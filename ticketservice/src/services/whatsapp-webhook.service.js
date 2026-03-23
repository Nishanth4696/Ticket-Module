/**
 * @module Application.Services.WhatsappWebhookService
 * @description Application service for handling WhatsApp webhook payloads.
 * Orchestrates three separate conversation flows: ticket creation (error flow),
 * ticket status checking, and policy/documentation queries. Uses RAG retrieval
 * and LLM for intelligent responses. Layer: application services. Depends on
 * Shared utils, Services.RagService, Services.LlmConversationService,
 * Services.IntentClassificationService, and infrastructure services for Redis
 * session management and WhatsApp messaging. Used by
 * Interfaces.HTTP.Controllers.WhatsappController.
 *
 * ─── FLOW 1: TICKET CREATION (Error Flow - Complete) ─────────────────────────
 *
 * State: START → WAIT_PROJECT_NAME → WAIT_ISSUE_DESCRIPTION →
 * WAIT_LLM_CLARIFICATION → WAIT_ATTACHMENT → TICKET_CREATED
 *
 * Steps:
 * 1. User clicks "Create Ticket"
 * 2. WAIT_PROJECT_NAME: Collect and validate project name
 * 3. WAIT_ISSUE_DESCRIPTION:
 * a. Classify intent (should be 'error')
 * b. Retrieve RAG context from tickets + knowledge_base
 * c. Generate LLM clarification questions
 * d. If DONE → skip to WAIT_ATTACHMENT
 * 4. WAIT_LLM_CLARIFICATION: Collect answers, ask follow-ups until max turns or DONE
 * 5. WAIT_ATTACHMENT: Download images, upload to Azure Blob Storage
 * 6. Create ticket with enriched description, fire-and-forget embedding save
 *
 * ─── FLOW 2: TICKET STATUS CHECK (Complete) ──────────────────────────────────
 *
 * State: START → WAIT_TICKET_ID → STATUS_DISPLAYED
 *
 * Steps:
 * 1. User clicks "Check Status"
 * 2. WAIT_TICKET_ID: Collect and validate ticket ID
 * 3. Query database for ticket details
 * 4. Display status, company, project, created date
 * 5. End session
 *
 * ─── FLOW 3: POLICY/DOCUMENTATION QUERY (Complete) ───────────────────────────
 *
 * State: START → WAIT_QUESTION → ANSWER_PROVIDED
 *
 * Steps:
 * 1. User clicks "Ask Question"
 * 2. WAIT_QUESTION: Collect question
 * 3. Classify intent (analytics/policy/error)
 * a. If analytics → Not yet implemented message
 * b. If error → Redirect to ticket creation flow
 * c. If policy → Retrieve from knowledge_base only (RAG)
 * 4. Generate LLM answer based on knowledge base context
 * 5. Send answer and end session
 */

import { downloadWhatsAppMedia } from "./download-whatsapp-media.js";
import { retrieveRagContext } from "./rag.service.js";
import { classifyIntent } from "./intent-classification.service.js";
import { createTicketFromSession } from "./ticket-creation.service.js";
import { validateTextInput, INPUT_LIMITS } from "./whatsapp-input-validator.service.js";
import {
  buildEnrichedDescription,
  CLARIFICATION_DONE_SENTINEL,
  generateClarificationQuestion,
} from "./llm-conversation.service.js";
import {
  createWhatsappSession,
  deleteWhatsappSession,
  getWhatsappSession,
  updateWhatsappSession,
} from "../utils/redissession.js";
import {
  sendAttachmentMenu,
  sendAttachmentOptions,
  sendWhatsAppTextMessage,
  sendWhatsAppWelcomeMessage,
} from "../infrastructure/whatsapp-api.adapter.js";
import { getCompanyDetailsByPhoneNumber, getSingleTicket } from "../models/ticket.model.js";
import { sanitiseInput } from "../shared/sanitise.util.js";
import { chatCompletion } from "../infrastructure/openai-api.adapter.js";
import { logger } from "../shared/logger.js";
import { config } from "../config/config.js";

// ─── Main handler ─────────────────────────────────────────────────────────────

/**
 * Handles WhatsApp webhook payloads and orchestrates session state transitions.
 * @function handleIncomingWhatsappWebhook
 * @name handleIncomingWhatsappWebhook
 * @memberof module:Application.Services.WhatsappWebhookService
 * @async
 * @param {Object} payload Raw webhook payload from WhatsApp provider.
 * @returns {Promise<{ statusCode: number }>} Response status to return.
 * @throws {Error} If downstream operations fail.
 */
export const handleIncomingWhatsappWebhook = async (payload) => {
  const value = payload?.entry?.[0]?.changes?.[0]?.value;
  const message = value?.messages?.[0];

  if (!message) {
    return { statusCode: 200 };
  }

  const phone = message.from;
  const session = await getWhatsappSession(phone);

  const text = message?.text?.body?.trim();
  const buttonId = message?.interactive?.button_reply?.id;
  const type = message?.type;

  if (!session) {
    const companyDetails = await getCompanyDetailsByPhoneNumber(phone);

    let welcomeText = "";
    if (companyDetails?.company_name) {
      welcomeText = `👋 Welcome to Dhvani Support, ${companyDetails?.company_name}! \n\nHow can we help you today?`;
    } else {
      welcomeText = `👋 Welcome to Dhvani Support.\n\nHow can we help you today?`;
    }
    await sendWhatsAppWelcomeMessage(phone, welcomeText);
    await createWhatsappSession(phone, {
      state: "START",
      company_name: companyDetails?.company_name ?? null,
    });
    return { statusCode: 200 };
  }

  switch (session.state) {
    case "START": {
      if (buttonId === "create_ticket") {
        await sendWhatsAppTextMessage(phone, "Please enter your project name.");
        await updateWhatsappSession(phone, { state: "WAIT_PROJECT_NAME" });
      } else if (buttonId === "check_status") {
        await sendWhatsAppTextMessage(phone, "Please send your ticket ID to check the status.");
        await updateWhatsappSession(phone, { state: "WAIT_TICKET_ID" });
      } else if (buttonId === "ask_question") {
        await sendWhatsAppTextMessage(
          phone,
          "Please ask your question. I can help with:\n• Policy & documentation queries\n• Product information\n• General support questions"
        );
        await updateWhatsappSession(phone, { state: "WAIT_QUESTION" });
      } else {
        // Any other unexpected input in START state
        const warningMsg = `Please select a valid option to proceed`;
        await sendWhatsAppWelcomeMessage(phone, warningMsg);
      }
      break;
    }
    case "WAIT_TICKET_ID": {
      const validation = validateTextInput(text, "ticket_id");

      if (!validation.valid) {
        const msg =
          validation.reason === "too_long"
            ? `Ticket ID is too long (max ${INPUT_LIMITS.ticket_id} characters). Please try again.`
            : "Ticket ID cannot be empty. Please enter your ticket ID.";
        await sendWhatsAppTextMessage(phone, msg);
        break;
      }
      const ticketDetails = await getSingleTicket(text.toUpperCase());

      if (!ticketDetails) {
        await sendWhatsAppTextMessage(
          phone,
          `No ticket found with ID ${text.toUpperCase()}. Please check the ID and try a new session.`
        );
        await deleteWhatsappSession(phone);
        break;
      }
      const { status, company_name, project_name, created_at, ticket_id } = ticketDetails;

      await sendWhatsAppTextMessage(
        phone,
        `🎫 *Ticket Update*\n\n` +
          `*Ticket ID:* ${ticket_id}\n` +
          `*Status:* ${
            status === "OPEN"
              ? "🟡 Open"
              : status === "IN PROGRESS"
                ? "🔵 In Progress"
                : status === "CLOSED"
                  ? "🟢 Closed"
                  : status
          }\n\n` +
          `*Company:* ${company_name}\n` +
          `*Project:* ${project_name}\n\n` +
          `*Created At:* ${new Date(created_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}\n\n` +
          `${
            status === "OPEN"
              ? "Thank you for reaching out. Our team will approach it immediately."
              : status === "IN PROGRESS"
                ? "Thank you for reaching out. Our team is currently working on your issue."
                : status === "CLOSED"
                  ? "Your ticket has been closed. Please check the application for more details."
                  : ""
          }`
      );
      await deleteWhatsappSession(phone);
      break;
    }
    case "WAIT_PROJECT_NAME": {
      //validate before advancing state
      const validation = validateTextInput(text, "project_name");
      if (!validation.valid) {
        const msg =
          validation.reason === "too_long"
            ? `Project name is too long (max ${INPUT_LIMITS.project_name} characters). Please try again.`
            : "Project name cannot be empty. Please enter your project name.";
        await sendWhatsAppTextMessage(phone, msg);
        break;
      }

      await updateWhatsappSession(phone, {
        state: "WAIT_ISSUE_DESCRIPTION",
        project_name: text,
      });
      await sendWhatsAppTextMessage(phone, "Please describe the issue.");
      break;
    }

    case "WAIT_ISSUE_DESCRIPTION": {
      //validate before advancing state
      const validation = validateTextInput(text, "issue_description");
      if (!validation.valid) {
        const msg =
          validation.reason === "too_long"
            ? `Description is too long (max ${INPUT_LIMITS.issue_description} characters). Please try again.`
            : "Issue description cannot be empty. Please describe the issue.";
        await sendWhatsAppTextMessage(phone, msg);
        break;
      }

      const sanitisedDescription = sanitiseInput(text);

      // Persist sanitised description and initialise attachments immediately
      await updateWhatsappSession(phone, {
        issue_description: sanitisedDescription,
        attachments: [],
      });

      // RAG + LLM clarification — any failure falls through to WAIT_ATTACHMENT
      // so ticket creation is never blocked.
      let firstQuestion = CLARIFICATION_DONE_SENTINEL;
      let ragContext = "";

      try {
        // Classify intent (analytics/policy/error)
        const { intent, confidence } = await classifyIntent(sanitisedDescription);
        logger.info("Intent classified for RAG retrieval", { intent, confidence });

        //Retrieve RAG context based on intent
        ragContext = await retrieveRagContext(sanitisedDescription, intent);

        // Generate first clarification question
        firstQuestion = await generateClarificationQuestion(ragContext, [], sanitisedDescription);
      } catch (err) {
        logger.warn("LLM clarification initialisation failed — proceeding to attachment step", {
          error: err.message,
        });
      }

      if (firstQuestion === CLARIFICATION_DONE_SENTINEL) {
        // No grounded questions available — go straight to attachment step
        await updateWhatsappSession(phone, { state: "WAIT_ATTACHMENT" });
        await sendAttachmentOptions(phone);
      } else {
        // Store RAG context so subsequent turns reuse it without re-embedding
        await updateWhatsappSession(phone, {
          state: "WAIT_LLM_CLARIFICATION",
          rag_context: ragContext,
          llm_conversation: [{ role: "assistant", content: firstQuestion }],
          llm_turn_count: 1,
        });
        await sendWhatsAppTextMessage(phone, firstQuestion);
      }
      break;
    }

    case "WAIT_LLM_CLARIFICATION": {
      // Validate the customer's reply
      const validation = validateTextInput(text, "issue_description");
      if (!validation.valid) {
        const lastQuestion =
          [...(session.llm_conversation || [])].reverse().find((m) => m.role === "assistant")
            ?.content || "your previous question";
        await sendWhatsAppTextMessage(phone, `Please reply to: ${lastQuestion}`);
        break;
      }

      const sanitisedReply = sanitiseInput(text);
      const currentHistory = session.llm_conversation || [];
      const currentTurnCount = session.llm_turn_count || 0;

      // Append the customer's reply to the conversation history
      const historyWithReply = [...currentHistory, { role: "user", content: sanitisedReply }];

      // If max turns reached, build enriched description and proceed — no more LLM calls
      if (currentTurnCount >= config.llm.maxClarificationTurns) {
        logger.info("LLM clarification max turns reached — proceeding to attachment step", {
          phone,
          turns: currentTurnCount,
        });
        const enrichedDescription = buildEnrichedDescription(
          session.issue_description,
          historyWithReply
        );
        await updateWhatsappSession(phone, {
          state: "WAIT_ATTACHMENT",
          issue_description: enrichedDescription,
          llm_conversation: historyWithReply,
        });
        await sendAttachmentOptions(phone);
        break;
      }

      // Ask the LLM for the next grounded question
      // Reuse stored RAG context — avoids re-embedding the same issue description
      const storedRagContext = session.rag_context || "";
      let nextQuestion = CLARIFICATION_DONE_SENTINEL;

      try {
        nextQuestion = await generateClarificationQuestion(
          storedRagContext,
          historyWithReply,
          session.issue_description
        );
      } catch (err) {
        logger.warn("LLM clarification question failed — proceeding to attachment step", {
          error: err.message,
        });
      }

      if (nextQuestion === CLARIFICATION_DONE_SENTINEL) {
        // LLM has no more grounded questions — build enriched description and proceed
        const enrichedDescription = buildEnrichedDescription(
          session.issue_description,
          historyWithReply
        );
        await updateWhatsappSession(phone, {
          state: "WAIT_ATTACHMENT",
          issue_description: enrichedDescription,
          llm_conversation: historyWithReply,
        });
        await sendAttachmentOptions(phone);
      } else {
        // Another grounded question — stay in clarification state
        const updatedHistory = [...historyWithReply, { role: "assistant", content: nextQuestion }];
        await updateWhatsappSession(phone, {
          state: "WAIT_LLM_CLARIFICATION",
          llm_conversation: updatedHistory,
          llm_turn_count: currentTurnCount + 1,
        });
        await sendWhatsAppTextMessage(phone, nextQuestion);
      }
      break;
    }

    case "WAIT_QUESTION": {
      const validation = validateTextInput(text, "issue_description");
      if (!validation.valid) {
        const msg =
          validation.reason === "too_long"
            ? `Question is too long (max ${INPUT_LIMITS.issue_description} characters). Please try again.`
            : "Question cannot be empty. Please ask your question.";
        await sendWhatsAppTextMessage(phone, msg);
        break;
      }

      const sanitisedQuestion = sanitiseInput(text);

      try {
        // Classify intent to determine if this is analytics/policy/error
        const { intent, confidence } = await classifyIntent(sanitisedQuestion);
        logger.info("Question intent classified", { intent, confidence, phone });

        // For analytics questions, we don't have implementation yet
        if (intent === "analytics") {
          await sendWhatsAppTextMessage(
            phone,
            "📊 Analytics queries are not yet supported. Please contact support for analytics reports."
          );
          await deleteWhatsappSession(phone);
          break;
        }

        // For error-type questions, redirect to ticket creation
        if (intent === "error") {
          await sendWhatsAppTextMessage(
            phone,
            "It looks like you're reporting an issue. Let me create a ticket for you.\n\nPlease enter your project name to continue."
          );
          await updateWhatsappSession(phone, {
            state: "WAIT_PROJECT_NAME",
            issue_description: sanitisedQuestion,
          });
          break;
        }

        // For policy questions, use RAG to retrieve documentation
        const ragContext = await retrieveRagContext(sanitisedQuestion, "policy");

        if (!ragContext || ragContext.trim().length === 0) {
          await sendWhatsAppTextMessage(
            phone,
            "I couldn't find relevant information in our knowledge base. Please contact support for assistance."
          );
          await deleteWhatsappSession(phone);
          break;
        }

        // Use LLM to generate answer based on knowledge base
        const systemPrompt = `You are a helpful customer support assistant. Answer the user's question based ONLY on the provided knowledge base context. If the context doesn't contain the answer, say "I don't have that information in our knowledge base."

Knowledge Base:
${ragContext}`;

        const messages = [
          { role: "system", content: systemPrompt },
          { role: "user", content: sanitisedQuestion },
        ];

        const answer = await chatCompletion(messages);

        await sendWhatsAppTextMessage(
          phone,
          `📚 ${answer}\n\nNeed more help? Start a new session.`
        );
        await deleteWhatsappSession(phone);
      } catch (err) {
        logger.error("Failed to process question", { error: err.message, phone });
        await sendWhatsAppTextMessage(
          phone,
          "Sorry, I encountered an error processing your question. Please try again or contact support."
        );
        await deleteWhatsappSession(phone);
      }
      break;
    }

    case "WAIT_ATTACHMENT": {
      if (buttonId === "skip_attachment") {
        // Fix #1 & #2: use shared helper (handles casing + no duplication)
        const result = await createTicketFromSession(session, phone);

        await sendWhatsAppTextMessage(
          phone,
          `Ticket created successfully.\nTicket ID: ${result.ticket_id}`
        );
        await deleteWhatsappSession(phone);
        return { statusCode: 200 };
      }

      if (buttonId === "upload_more") {
        await updateWhatsappSession(phone, { expecting_more: true });
        await sendWhatsAppTextMessage(phone, "Please send the next screenshot.");
        return { statusCode: 200 };
      }

      if (buttonId === "done_attachment") {
        // Fix #1 & #2: use shared helper (handles casing + no duplication)
        const result = await createTicketFromSession(session, phone);

        await sendWhatsAppTextMessage(
          phone,
          `Ticket created successfully.\nTicket ID: ${result.ticket_id}`
        );
        await deleteWhatsappSession(phone);
        return { statusCode: 200 };
      }

      if (type === "image") {
        const mediaId = message.image.id;
        const filePath = await downloadWhatsAppMedia(mediaId, phone);

        const latestSession = await getWhatsappSession(phone);
        const attachments = latestSession.attachments || [];
        const isFirstAttachment = attachments.length === 0;
        const expectingMore = latestSession.expecting_more;

        attachments.push(filePath);

        await updateWhatsappSession(phone, {
          attachments,
          expecting_more: false,
        });

        if (isFirstAttachment || expectingMore) {
          await sendAttachmentMenu(phone);
        }

        return { statusCode: 200 };
      }

      break;
    }
  }

  return { statusCode: 200 };
};
