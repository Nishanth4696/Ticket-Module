/**
 * @module Services.LlmConversationService
 * @description Orchestrates the LLM-powered clarification conversation for
 * WhatsApp ticket creation. Builds the message array from the system prompt,
 * RAG context, and session conversation history, calls the LLM, and returns
 * either a follow-up question or the DONE sentinel.
 * Layer: application services. Depends on Shared.Utils.OpenAiUtil,
 * Shared.Utils.LlmPromptTemplate, and Shared.Utils.Logger.
 * Used by Application.Services.WhatsappWebhookService.
 */

import { chatCompletion } from "../infrastructure/openai-api.adapter.js";
import { buildSystemPrompt } from "../utils/llm-prompt.template.js";
import { logger } from "../shared/logger.js";

// ─── Constants ────────────────────────────────────────────────────────────────

/**
 * Sentinel string the LLM returns when it has no more grounded questions.
 * Compared case-insensitively and trimmed before evaluation.
 * @constant {string}
 */
export const CLARIFICATION_DONE_SENTINEL = "DONE";

// ─── Exported functions ───────────────────────────────────────────────────────

/**
 * Asks the LLM for the next clarification question based on RAG context and
 * the current conversation history. Returns the DONE sentinel if the LLM
 * signals it has no more grounded questions, or if the LLM call fails
 * (fail-safe: never blocks ticket creation).
 *
 * @function generateClarificationQuestion
 * @name generateClarificationQuestion
 * @memberof module:Services.LlmConversationService
 * @async
 * @param {string} ragContext Formatted RAG context string from Services.RagService.
 * Pass an empty string when no similar tickets were found.
 * @param {Array<{role: string, content: string}>} conversationHistory Ordered
 * array of prior assistant/user turns for this session. Pass an empty array
 * on the first call (after issue description is received).
 * @param {string} issueDescription Sanitised issue description from the customer.
 * Appended as the first user message so the LLM has the full context.
 * @returns {Promise<string>} The LLM's follow-up question, or "DONE" if no
 * further questions are needed or if the LLM call fails.
 *
 * @example
 * // First call — no prior history
 * const question = await generateClarificationQuestion(ragContext, [], "Payment failing at checkout");
 * // → "Which payment method are you using — card, UPI, or net banking?"
 *
 * @example
 * // Subsequent call — with history
 * const question = await generateClarificationQuestion(ragContext, [
 *   { role: "assistant", content: "Which payment method are you using?" },
 *   { role: "user",      content: "UPI" },
 * ], "Payment failing at checkout");
 * // → "Are you seeing a specific error message, or does the payment just get stuck?"
 *
 * @example
 * // No similar tickets found — LLM responds DONE immediately
 * const question = await generateClarificationQuestion("", [], "Something unusual happened");
 * // → "DONE"
 */
export const generateClarificationQuestion = async (
  ragContext,
  conversationHistory,
  issueDescription
) => {
  const systemPrompt = buildSystemPrompt(ragContext);

  // Build the full message array:
  // 1. System prompt (with RAG context injected)
  // 2. First user message — the original issue description
  // 3. All prior assistant/user turns from this session
  const messages = [
    { role: "system", content: systemPrompt },
    { role: "user", content: issueDescription },
    ...conversationHistory,
  ];

  logger.info("Requesting LLM clarification question", {
    ragContextLength: ragContext.length,
    historyTurns: conversationHistory.length,
  });

  let response;

  try {
    response = await chatCompletion(messages);
  } catch (err) {
    // LLM failures must never block ticket creation — log and return DONE
    logger.warn("LLM clarification call failed — returning DONE to proceed with ticket creation", {
      error: err.message,
    });
    return CLARIFICATION_DONE_SENTINEL;
  }

  // Normalise: trim whitespace and check case-insensitively for the DONE sentinel
  const normalised = response.trim();

  if (normalised.toUpperCase() === CLARIFICATION_DONE_SENTINEL) {
    logger.info("LLM returned DONE — clarification complete");
    return CLARIFICATION_DONE_SENTINEL;
  }

  logger.info("LLM returned clarification question", { question: normalised });
  return normalised;
};

/**
 * Builds an enriched issue description by appending all clarification Q&A
 * turns to the original issue description. Called when transitioning out of
 * the WAIT_LLM_CLARIFICATION state before ticket creation.
 *
 * @function buildEnrichedDescription
 * @name buildEnrichedDescription
 * @memberof module:Services.LlmConversationService
 * @param {string} originalDescription The original sanitised issue description.
 * @param {Array<{role: string, content: string}>} conversationHistory All
 * assistant/user turns collected during clarification.
 * @returns {string} Single combined string with original description followed
 * by each Q&A pair on new lines, ready to store as issue_description.
 *
 * @example
 * buildEnrichedDescription("Payment failing at checkout", [
 *   { role: "assistant", content: "Which payment method?" },
 *   { role: "user",      content: "UPI" },
 *   { role: "assistant", content: "Any error message shown?" },
 *   { role: "user",      content: "No, just stuck on processing." },
 * ]);
 * // →
 * // "Payment failing at checkout
 * //  Q: Which payment method?
 * //  A: UPI
 * //  Q: Any error message shown?
 * //  A: No, just stuck on processing."
 */
export const buildEnrichedDescription = (originalDescription, conversationHistory) => {
  if (!conversationHistory.length) return originalDescription;

  const qaLines = conversationHistory.map((msg) => {
    const prefix = msg.role === "assistant" ? "Q" : "A";
    return `${prefix}: ${msg.content}`;
  });

  return [originalDescription, ...qaLines].join("\n");
};
