/**
 * @module Services.TicketCreationService
 * @description Service for creating tickets from WhatsApp sessions. Handles
 * ticket ID generation with collision retry logic, Azure Blob Storage uploads,
 * and RAG embedding persistence. Layer: application services. Depends on
 * Infrastructure.Models.TicketModel, Shared.Utils.AzureBlobUtil, and
 * Shared.Utils.OpenAiUtil. Used by Services.WhatsappWebhookService.
 */

import { createTicket, getTicketCountByCompany } from "../models/ticket.model.js";
import { generateTicketId } from "../shared/generate-ticket-id.util.js";
import { uploadMultipleFilesToAzureBlob } from "../infrastructure/azure-blob-storage.adapter.js";
import { formatIssueDescription, getEmbedding } from "../infrastructure/openai-api.adapter.js";
import { saveTicketEmbedding } from "../models/knowledge-base.model.js";
import { logger } from "../shared/logger.js";

// ─── Constants ────────────────────────────────────────────────────────────────

const MAX_TICKET_RETRIES = 3;

// ─── Exported functions ───────────────────────────────────────────────────────

/**
 * Builds and persists a ticket from the current session.
 * Uploads attachments to Azure Blob Storage and stores Azure URLs in the database.
 * Normalises companyName casing before the count query so the DB lookup
 * is consistent (company_name is stored as uppercase in every row).
 *
 * Implements retry logic for ticket ID collisions — if a duplicate ticket_id
 * constraint violation occurs (Postgres 23505), retries up to MAX_TICKET_RETRIES
 * times by re-querying the count and generating a new suffix.
 *
 * Fire-and-forget: embeds the issue description and saves it to the RAG
 * knowledge base after successful ticket creation (never blocks or throws).
 *
 * @function createTicketFromSession
 * @name createTicketFromSession
 * @memberof module:Services.TicketCreationService
 * @async
 * @param {Object} session Current Redis session object.
 * @param {string} session.company_name Company name (will be uppercased).
 * @param {string} session.project_name Project name (will be uppercased).
 * @param {string} session.issue_description Issue description text.
 * @param {string[]} [session.attachments=[]] Local file paths to upload.
 * @param {string|null} [session.created_user_email=null] Creator email.
 * @param {string} phone Sender phone number (used for created_user_number).
 * @returns {Promise<Object>} Created ticket row from database.
 * @throws {Error} If company name is missing/invalid, or if ticket creation
 * fails after all retries.
 *
 * @example
 * const ticket = await createTicketFromSession({
 *   company_name: "acme corp",
 *   project_name: "web app",
 *   issue_description: "Payment failing at checkout\nQ: Which method?\nA: UPI",
 *   attachments: ["/tmp/screenshot1.jpg", "/tmp/screenshot2.jpg"],
 *   created_user_email: "user@example.com",
 * }, "+911234567890");
 * // → { ticket_id: "ACMECORP-WEB-APP-42", status: "OPEN", ... }
 */
export const createTicketFromSession = async (session, phone) => {
  const rawCompanyName = session && session.company_name;

  if (typeof rawCompanyName !== "string" || !rawCompanyName.trim()) {
    logger.error("Missing or invalid company name in WhatsApp session — cannot create ticket", {
      session,
      phone,
    });
    throw new Error("Missing or invalid company name in WhatsApp session; ticket creation aborted");
  }

  const companyName = rawCompanyName.trim().toUpperCase();

  for (let attempt = 1; attempt <= MAX_TICKET_RETRIES; attempt++) {
    try {
      const companyTicketCount = await getTicketCountByCompany(companyName);
      const ticketId = generateTicketId(companyName, companyTicketCount);

      // Upload attachments to Azure Blob Storage if any exist
      let attachmentUrls = [];
      const localFilePaths = session.attachments || [];

      if (localFilePaths.length > 0) {
        try {
          const { successful, failed } = await uploadMultipleFilesToAzureBlob(
            localFilePaths,
            companyName,
            ticketId
          );

          // Collect Azure URLs for successfully uploaded files.
          // uploadMultipleFilesToAzureBlob already deletes local files for
          // successful uploads internally, so no manual cleanup is needed here.
          const azureUrls = successful.map((s) => s.url);

          // Fall back to retaining local paths for any files that failed to
          // upload so the ticket is still persisted with whatever path is
          // available rather than silently losing the attachment reference.
          const fallbackPaths = failed.map((f) => f.localFilePath);

          attachmentUrls = [...azureUrls, ...fallbackPaths];

          logger.info("Attachments processed for Azure Blob Storage", {
            ticketId,
            companyName,
            successCount: successful.length,
            failureCount: failed.length,
          });
        } catch (uploadError) {
          // Only reached if Azure client initialisation itself fails (e.g.
          // missing config). Per-file failures are handled inside the util
          // via Promise.allSettled and never reach here.
          logger.error("Failed to initialise Azure upload, falling back to local paths", {
            err: uploadError.message,
            ticketId,
            companyName,
          });
          // Preserve all local paths so the ticket is not created without
          // any attachment reference.
          attachmentUrls = localFilePaths;
        }
      }
      // Format the description using LLM
      const cleanDescription = await formatIssueDescription(session);
      const ticket = await createTicket({
        ticketId,
        projectName: session.project_name.toUpperCase(),
        companyName,
        issueDescription: cleanDescription || session.issue_description,
        attachmentUrls,
        createdUserNumber: phone,
        createdUserEmail: session.created_user_email || null,
        status: "OPEN",
        channel: "whatsapp", // Explicitly set channel for WhatsApp tickets
      });

      // Fire-and-forget: embed the issue description and persist it so this
      // ticket becomes part of the RAG knowledge base for future sessions.
      // Must never block or throw — ticket creation is already complete.
      getEmbedding(session.issue_description)
        .then((embedding) => {
          const content = `Project: ${session.project_name}\n\nIssue: ${session.issue_description}`;
          const metadata = {
            project_name: session.project_name,
            status: "OPEN",
            created_at: new Date().toISOString(),
          };
          return saveTicketEmbedding(ticketId, embedding, content, metadata);
        })
        .catch((err) =>
          logger.warn("Failed to save ticket embedding — RAG index not updated for this ticket", {
            ticketId,
            error: err.message,
          })
        );

      return ticket;
    } catch (error) {
      const isDuplicateTicketId =
        error.code === "23505" && // ← Postgres unique constraint violation code
        error.constraint?.includes("ticket_id");

      if (isDuplicateTicketId && attempt < MAX_TICKET_RETRIES) {
        logger.warn(`Ticket ID collision on attempt ${attempt}, retrying...`, {
          companyName,
          attempt,
        });
        continue; // retry — next attempt re-queries count + generates new suffix
      }

      // Not a collision, or retries exhausted — rethrow
      throw error;
    }
  }
};
