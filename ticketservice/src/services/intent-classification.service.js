/**
 * Intent classification service module.
 * @module Services.IntentClassificationService
 * @description Classifies user queries into one of three intents (Analytics,
 * Policy/Docs, or Error/Tickets) using LLM. This routes the query to the
 * appropriate handler as per the RAG architecture. Layer: services. Depends on
 * Shared.Utils.OpenAiUtil. Used by Services.WhatsappWebhookService.
 */
import { chatCompletion } from "../infrastructure/openai-api.adapter.js";
import { logger } from "../shared/logger.js";

/**
 * Intent classification result.
 * @typedef {Object} IntentClassification
 * @property {'analytics'|'policy'|'error'} intent Classified intent type.
 * @property {number} confidence Confidence score between 0 and 1.
 * @property {string} reasoning Brief explanation of the classification.
 */

/**
 * System prompt for intent classification.
 * Instructs the LLM to classify user queries into exactly one of three categories.
 * @private
 * @constant
 */
const INTENT_CLASSIFICATION_PROMPT = `You are an intent classification system for a customer support chatbot.

Classify the user's query into EXACTLY ONE of these three categories:

1. **analytics** - User wants data, metrics, statistics, reports, or insights
   Examples: "How many tickets were created last week?", "Show me response time trends", "What's our average resolution time?"

2. **policy** - User wants information from manuals, policies, documentation, or procedures
   Examples: "What is the refund policy?", "How do I reset my password?", "What are the API rate limits?"

3. **error** - User is reporting an issue, error, bug, or needs troubleshooting help
   Examples: "Payment is failing", "App crashes on login", "I can't access my account"

Respond in this EXACT JSON format (no markdown, no extra text):
{
  "intent": "analytics" | "policy" | "error",
  "confidence": 0.95,
  "reasoning": "Brief explanation in one sentence"
}`;

/**
 * Classifies a user query into one of three intent categories using LLM.
 * Returns the intent, confidence score, and reasoning. Defaults to "error"
 * intent if classification fails or confidence is too low.
 *
 * @function classifyIntent
 * @name classifyIntent
 * @memberof module:Services.IntentClassificationService
 * @async
 * @param {string} userQuery The sanitized user query text.
 * @returns {Promise<IntentClassification>} Classification result with intent,
 * confidence, and reasoning.
 *
 * @example
 * const result = await classifyIntent("How many tickets were created today?");
 * // → { intent: "analytics", confidence: 0.92, reasoning: "User asks for ticket count metric" }
 *
 * @example
 * const result = await classifyIntent("What is the refund policy?");
 * // → { intent: "policy", confidence: 0.95, reasoning: "User requests policy information" }
 *
 * @example
 * const result = await classifyIntent("App crashes when I log in");
 * // → { intent: "error", confidence: 0.98, reasoning: "User reports a technical issue" }
 */
export const classifyIntent = async (userQuery) => {
  try {
    logger.info("Classifying user intent", { queryLength: userQuery.length });

    const messages = [
      { role: "system", content: INTENT_CLASSIFICATION_PROMPT },
      { role: "user", content: userQuery },
    ];

    const response = await chatCompletion(messages);

    // Parse JSON response
    let classification;
    try {
      classification = JSON.parse(response);
    } catch (parseError) {
      logger.warn("Failed to parse intent classification JSON, defaulting to error intent", {
        response,
        error: parseError.message,
      });
      return {
        intent: "error",
        confidence: 0.5,
        reasoning: "Classification parsing failed, defaulting to error handling",
      };
    }

    // Validate intent value
    const validIntents = ["analytics", "policy", "error"];
    if (!validIntents.includes(classification.intent)) {
      logger.warn("Invalid intent returned, defaulting to error", {
        receivedIntent: classification.intent,
      });
      return {
        intent: "error",
        confidence: 0.5,
        reasoning: "Invalid intent returned by LLM, defaulting to error handling",
      };
    }

    // Validate confidence score
    const confidence =
      typeof classification.confidence === "number" &&
      classification.confidence >= 0 &&
      classification.confidence <= 1
        ? classification.confidence
        : 0.5;

    logger.info("Intent classified successfully", {
      intent: classification.intent,
      confidence,
      reasoning: classification.reasoning,
    });

    return {
      intent: classification.intent,
      confidence,
      reasoning: classification.reasoning || "No reasoning provided",
    };
  } catch (error) {
    logger.error("Intent classification failed, defaulting to error intent", {
      error: error.message,
    });

    // Default to error intent if classification fails — ensures graceful fallback
    return {
      intent: "error",
      confidence: 0.3,
      reasoning: "Classification service failed, defaulting to error ticket creation",
    };
  }
};
