/**
 * OpenAI API adapter module.
 * @module Infrastructure.OpenAiApiAdapter
 * @description Adapter for OpenAI API providing chat completions and text
 * embeddings. Uses lazy singleton pattern for client initialisation.
 * Layer: infrastructure (external API boundary). Depends on Config.EnvConfig.
 * Used by Services.RagService, Services.LlmConversationService, and
 * Services.IntentClassificationService.
 */
import OpenAI from "openai";
import { config } from "../config/config.js";
import { AppError } from "../errors/app.error.js";
import { logger } from "../shared/logger.js";

// ─── Lazy singleton ───────────────────────────────────────────────────────────

/** @type {OpenAI|null} */
let _client = null;

/**
 * Returns the shared OpenAI client instance, initialising it on first call.
 * Throws if OPENAI_API_KEY is not configured.
 * @private
 * @returns {OpenAI} Configured OpenAI client.
 * @throws {AppError} If OPENAI_API_KEY is missing from environment config.
 */
const getClient = () => {
  if (_client) return _client;

  if (!config.llm.openAiApiKey) {
    throw AppError("OPENAI_API_KEY is not configured.", 500, "LLM Configuration Error");
  }

  _client = new OpenAI({ apiKey: config.llm.openAiApiKey });

  return _client;
};

// ─── Exported functions ───────────────────────────────────────────────────────

/**
 * Generates a vector embedding for the given text using the configured
 * embedding model. The returned array has 1536 dimensions for
 * text-embedding-3-small and is suitable for pgvector cosine similarity search.
 *
 * @function getEmbedding
 * @name getEmbedding
 * @memberof module:Shared.Utils.OpenAiUtil
 * @async
 * @param {string} text Plain text to embed. Should be sanitised before calling.
 * @returns {Promise<number[]>} Array of 1536 floating-point numbers representing
 * the semantic embedding of the input text.
 * @throws {AppError} If the OpenAI API call fails or returns an unexpected shape.
 *
 * @example
 * const vector = await getEmbedding("payment failing at checkout");
 * // → [0.0023, -0.0154, ...] (1536 numbers)
 */
export const getEmbedding = async (text) => {
  const client = getClient();

  logger.info("Requesting text embedding from OpenAI", {
    model: config.llm.embeddingModel,
    textLength: text.length,
  });

  const response = await client.embeddings.create({
    model: config.llm.embeddingModel,
    input: text,
  });

  const embedding = response?.data?.[0]?.embedding;

  if (!Array.isArray(embedding) || embedding.length === 0) {
    throw AppError("OpenAI embedding response has unexpected shape.", 502, "LLM Upstream Error");
  }

  logger.info("Embedding received", { dimensions: embedding.length });

  return embedding;
};

/**
 * Sends a chat completion request to the configured LLM model.
 * Returns the raw text content of the first choice.
 * The caller is responsible for interpreting the response (e.g. checking for "DONE").
 *
 * @function chatCompletion
 * @name chatCompletion
 * @memberof module:Shared.Utils.OpenAiUtil
 * @async
 * @param {Array<{role: string, content: string}>} messages Ordered message array
 * following the OpenAI chat format. Must include at least a system message.
 * @returns {Promise<string>} Trimmed text content of the LLM's response.
 * @throws {AppError} If the OpenAI API call fails or returns an empty response.
 *
 * @example
 * const reply = await chatCompletion([
 *   { role: "system",    content: "You are a support triage bot." },
 *   { role: "user",      content: "Payment is failing at checkout." },
 * ]);
 * // → "Which payment method are you using — card, UPI, or net banking?"
 */
export const chatCompletion = async (messages) => {
  const client = getClient();

  logger.info("Requesting chat completion from OpenAI", {
    model: config.llm.model,
    messageCount: messages.length,
  });

  const response = await client.chat.completions.create({
    model: config.llm.model,
    messages,
    temperature: 0.2, // low temperature — factual, grounded responses only
    max_tokens: 200, // follow-up questions are short; cap prevents verbose output
  });

  const content = response?.choices?.[0]?.message?.content?.trim();

  if (!content) {
    throw new AppError("OpenAI chat completion returned empty content.", 502, "LLM Upstream Error");
  }

  logger.info("Chat completion received", { contentLength: content.length });

  return content;
};

/**
 * Converts a raw ticket issue description (with Q&A format) into a
 * clean, meaningful description suitable for storing in the database.
 *
 * @param {Object} ticket - The raw ticket object
 * @returns {Promise<string>} - Formatted issue description
 */
export const formatIssueDescription = async (ticket) => {
  const client = getClient();
  const { issue_description, project_name, company_name } = ticket;

  const prompt = `
You are a technical support assistant. Below is a raw issue description collected from a support ticket via WhatsApp. It contains an initial complaint followed by a Q&A between the support agent and user.

Company: ${company_name}
Project: ${project_name}

Raw Issue Description:
"""
${issue_description}
"""

Convert this into a clear, concise, professional issue description in 2–4 sentences. 
- Do NOT include Q&A format.
- Summarize the problem, what the user was doing, and any relevant technical detail.
- Use plain technical English.
- Output only the final description text, nothing else.
`;

  const response = await client.chat.completions.create({
    model: "gpt-4o-mini", // or "gpt-4o" for better quality
    messages: [{ role: "user", content: prompt }],
    temperature: 0.3,
    max_tokens: 300,
  });

  return response.choices[0].message.content.trim();
};
