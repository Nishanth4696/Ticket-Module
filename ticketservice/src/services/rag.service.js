/**
 * @module Services.RagService
 * @description Retrieval-Augmented Generation (RAG) service. Embeds a user query,
 * routes to appropriate retrieval strategy based on intent (analytics, policy, or
 * error), and returns formatted context for LLM. Supports three-path architecture:
 * Analytics → metrics/KPIs, Policy → documentation, Error → similar tickets.
 * Layer: application services. Depends on Shared.Utils.OpenAiUtil and
 * Infrastructure.Models.KnowledgeBaseModel. Used by Services.LlmConversationService.
 */

import { getEmbedding } from "../infrastructure/openai-api.adapter.js";
import { findSimilarTickets, findSimilarKnowledgeEntries } from "../models/knowledge-base.model.js";
import { logger } from "../shared/logger.js";

// ─── Constants ────────────────────────────────────────────────────────────────

/** Minimum cosine similarity score for a result to be included in context. */
const SIMILARITY_THRESHOLD = 0.75;

/** Maximum similar tickets to retrieve from the tickets table. */
const MAX_SIMILAR_TICKETS = 5;

/** Maximum entries to retrieve from the knowledge_base table. */
const MAX_KNOWLEDGE_ENTRIES = 3;

// ─── Private helpers ──────────────────────────────────────────────────────────

/**
 * Formats an array of similar ticket rows into a numbered plain-text list.
 * @private
 * @param {import("../models/knowledge-base.model.js").SimilarTicket[]} tickets
 * @returns {string} Formatted multi-line string or empty string if no tickets.
 */
const formatTickets = (tickets) => {
  if (!tickets.length) return "";

  const lines = tickets.map(
    (t, i) =>
      `${i + 1}. [${t.project_name}] ${t.issue_description.substring(0, 200).trim()}` +
      (t.status ? ` — status: ${t.status}` : "")
  );

  return `Similar past tickets:\n${lines.join("\n")}`;
};

/**
 * Formats an array of knowledge base entries into a numbered plain-text list.
 * @private
 * @param {import("../models/knowledge-base.model.js").SimilarKnowledgeEntry[]} entries
 * @returns {string} Formatted multi-line string or empty string if no entries.
 */
const formatKnowledgeEntries = (entries) => {
  if (!entries.length) return "";

  const lines = entries.map(
    (e, i) => `${i + 1}. ${e.content.substring(0, 300).trim()}` + (e.source ? ` [${e.source}]` : "")
  );

  return `Knowledge base:\n${lines.join("\n")}`;
};

// ─── Exported functions ───────────────────────────────────────────────────────

/**
 * Retrieves RAG context for error/ticket intent queries.
 * Searches both similar past tickets and knowledge base entries.
 *
 * @private
 * @param {number[]} embedding Query vector.
 * @returns {Promise<string>} Formatted context or empty string.
 */
const retrieveErrorContext = async (embedding) => {
  const [similarTickets, knowledgeEntries] = await Promise.all([
    findSimilarTickets(embedding, SIMILARITY_THRESHOLD, MAX_SIMILAR_TICKETS),
    findSimilarKnowledgeEntries(embedding, SIMILARITY_THRESHOLD, MAX_KNOWLEDGE_ENTRIES),
  ]);

  logger.info("Error context retrieval complete", {
    similarTicketsFound: similarTickets.length,
    knowledgeEntriesFound: knowledgeEntries.length,
  });

  const ticketSection = formatTickets(similarTickets);
  const knowledgeSection = formatKnowledgeEntries(knowledgeEntries);

  if (!ticketSection && !knowledgeSection) {
    return "";
  }

  return [ticketSection, knowledgeSection].filter(Boolean).join("\n\n");
};

/**
 * Retrieves RAG context for policy/documentation intent queries.
 * Searches only knowledge base (no ticket history needed for policy questions).
 *
 * @private
 * @param {number[]} embedding Query vector.
 * @returns {Promise<string>} Formatted context or empty string.
 */
const retrievePolicyContext = async (embedding) => {
  const knowledgeEntries = await findSimilarKnowledgeEntries(
    embedding,
    SIMILARITY_THRESHOLD,
    MAX_KNOWLEDGE_ENTRIES * 2 // Retrieve more for policy queries
  );

  logger.info("Policy context retrieval complete", {
    knowledgeEntriesFound: knowledgeEntries.length,
  });

  return formatKnowledgeEntries(knowledgeEntries);
};

/**
 * Retrieves RAG context for analytics intent queries.
 * Currently returns empty — analytics queries will be handled by SQL generation
 * in a future implementation. Placeholder for architectural consistency.
 *
 * @private
 * @param {number[]} _embedding Query vector (unused — reserved for future).
 * @returns {Promise<string>} Empty string (analytics uses SQL, not RAG).
 */
const retrieveAnalyticsContext = async (_embedding) => {
  logger.info("Analytics context retrieval — currently not implemented, returning empty");
  // TODO: Implement analytics query handler (SQL generation from natural language)
  return "";
};

/**
 * Retrieves RAG context based on classified intent.
 * Routes to appropriate retrieval strategy: error → tickets + KB,
 * policy → KB only, analytics → placeholder (future: SQL generation).
 *
 * Returns an empty string if no results meet the similarity threshold or if
 * the embedding / retrieval step fails.
 *
 * @function retrieveRagContext
 * @name retrieveRagContext
 * @memberof module:Services.RagService
 * @async
 * @param {string} userQuery Sanitised user query text.
 * @param {'analytics'|'policy'|'error'} intent Classified intent from intent service.
 * @returns {Promise<string>} Formatted RAG context string ready to inject into
 * the system prompt, or an empty string if no relevant context was found.
 *
 * @example
 * const context = await retrieveRagContext("payment failing at checkout", "error");
 * // → "Similar past tickets:\n1. [ShopEasy] UPI payment stuck...\n\nKnowledge base:\n1. For payment issues..."
 *
 * @example
 * const context = await retrieveRagContext("What is the refund policy?", "policy");
 * // → "Knowledge base:\n1. Refund policy: Full refund within 30 days..."
 *
 * @example
 * const context = await retrieveRagContext("How many tickets last week?", "analytics");
 * // → "" (analytics not yet implemented)
 */
export const retrieveRagContext = async (userQuery, intent = "error") => {
  logger.info("RAG retrieval started", {
    queryLength: userQuery.length,
    intent,
  });

  let embedding;

  try {
    embedding = await getEmbedding(userQuery);
  } catch (err) {
    logger.warn("RAG embedding failed — skipping retrieval, returning empty context", {
      error: err.message,
    });
    return "";
  }

  try {
    switch (intent) {
      case "analytics":
        return await retrieveAnalyticsContext(embedding);
      case "policy":
        return await retrievePolicyContext(embedding);
      case "error":
      default:
        return await retrieveErrorContext(embedding);
    }
  } catch (err) {
    logger.warn("RAG similarity search failed — returning empty context", {
      error: err.message,
      intent,
    });
    return "";
  }
};
