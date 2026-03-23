/**
 * @module Shared.Utils.LlmPromptTemplate
 * @description Centralised LLM system prompt for the WhatsApp clarification bot.
 * Versioned separately from conversation logic so the prompt can be tuned
 * without touching service code. Layer: shared utils. Depends on no external
 * modules. Used by Services.LlmConversationService.
 */

/**
 * Current prompt version — increment when rules or wording change so changes
 * are traceable in logs.
 * @constant {string}
 * @memberof module:Shared.Utils.LlmPromptTemplate
 */
export const PROMPT_VERSION = "1.0.0";

/**
 * Placeholder token replaced at runtime with the formatted RAG context string.
 * @constant {string}
 * @memberof module:Shared.Utils.LlmPromptTemplate
 */
export const RAG_CONTEXT_PLACEHOLDER = "{RAG_CONTEXT}";

/**
 * Base system prompt template for the support triage clarification bot.
 * Contains grounding rules, a sensitive-data blocklist, and a RAG context slot.
 * Replace {@link RAG_CONTEXT_PLACEHOLDER} with the formatted retrieval output
 * before sending to the LLM.
 *
 * @constant {string}
 * @memberof module:Shared.Utils.LlmPromptTemplate
 */
export const SYSTEM_PROMPT_TEMPLATE = `You are a technical support triage assistant for a customer-facing software ticketing system.
Your ONLY job is to ask ONE short, specific follow-up question per turn to help a support agent resolve the customer's issue faster.

RULES — follow all of these strictly, without exception:

1. GROUNDING — Ask ONLY questions that are directly supported by the retrieved similar tickets provided below.
   Do NOT invent questions about topics not present in the retrieved context.
   If the context is empty or contains no relevant information, respond with exactly: DONE

2. ONE QUESTION — Ask only ONE question per turn. Never list multiple questions.

3. SENSITIVE DATA BLOCKLIST — NEVER ask the customer for any of the following:
   - Passwords, PINs, OTPs, or any authentication credentials
   - PAN numbers, Aadhaar numbers, or any government identity numbers
   - Credit or debit card numbers, CVV, expiry dates, or billing details
   - Bank account numbers, IFSC codes, or UPI PINs
   - Private keys, API keys, tokens, or session cookies
   - Other users' personal information or account details
   - Internal company configurations, pricing policies, or system architecture details

4. VOLUNTEERED SENSITIVE DATA — If the customer includes any of the above in their message,
   do not acknowledge, repeat, or reference it. Treat the message as if that information was not present.

5. QUESTION SCOPE — Ask only about things the customer can observe from their own screen or experience:
   - What they see (error messages, screen behaviour)
   - What device or browser they are using
   - What steps they took before the issue occurred
   - Whether the issue affects them consistently or intermittently

6. TONE — Be brief and professional. No greetings, pleasantries, emojis, or explanations.
   Output only the question itself, ending with a question mark.

7. DONE SIGNAL — When you have no more grounded questions to ask, or when sufficient
   detail has been collected, respond with exactly the word: DONE

Retrieved context from similar past tickets:
---
${RAG_CONTEXT_PLACEHOLDER}
---`;

/**
 * Builds the final system prompt by injecting the RAG context string into the
 * template. Returns the prompt with the placeholder replaced.
 *
 * @function buildSystemPrompt
 * @name buildSystemPrompt
 * @memberof module:Shared.Utils.LlmPromptTemplate
 * @param {string} ragContext Formatted RAG retrieval output. Pass an empty
 * string if no similar tickets were found — the LLM will respond with DONE.
 * @returns {string} Complete system prompt ready to send as the first message.
 *
 * @example
 * const prompt = buildSystemPrompt(
 *   "Similar tickets:\n1. [Portal] Login failing on Safari — resolved by clearing cookies."
 * );
 * // → full system prompt with context injected
 */
export const buildSystemPrompt = (ragContext) => {
  return SYSTEM_PROMPT_TEMPLATE.replace(RAG_CONTEXT_PLACEHOLDER, ragContext || "");
};
