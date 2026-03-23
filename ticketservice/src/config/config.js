/**
 * @module Config.EnvConfig
 * @description Environment configuration module. Layer: config. Depends on
 * dotenv and process.env. Used by App.Server and Config.DB.
 */
import dotenv from "dotenv";

dotenv.config();

const DEFAULT_MAX_CLARIFICATION_TURNS = 3;

const maxClarificationTurns = (() => {
  const raw = process.env.LLM_MAX_CLARIFICATION_TURNS;
  const parsed =
    raw !== undefined && raw !== null && raw !== ""
      ? parseInt(raw, 10)
      : DEFAULT_MAX_CLARIFICATION_TURNS;

  if (Number.isNaN(parsed) || parsed <= 0) {
    return DEFAULT_MAX_CLARIFICATION_TURNS;
  }

  return parsed;
})();

/**
 * Runtime configuration derived from environment variables.
 * @name config
 * @memberof module:Config.EnvConfig
 * @type {Object}
 * @property {string|undefined} port HTTP server port.
 * @property {string|undefined} databaseUrl PostgreSQL connection string.
 * @property {string|undefined} jwtSecret JWT signing secret.
 * @property {string} nodeEnv Runtime environment.
 * @property {string|undefined} redisUrl Redis connection string.
 * @property {Object} llm LLM and RAG configuration.
 * @property {string|undefined} llm.openAiApiKey OpenAI API key.
 * @property {string} llm.model Chat completion model name.
 * @property {string} llm.embeddingModel Embedding model name.
 * @property {number} llm.maxClarificationTurns Maximum RAG clarification turns before proceeding to attachment.
 */
export const config = {
  port: process.env.PORT,
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET,
  nodeEnv: process.env.NODE_ENV || "development",
  redis: {
    url: process.env.REDIS_URL,
    host: process.env.REDIS_HOST,
    port: process.env.REDIS_PORT,
    tls: process.env.REDIS_TLS === "true",
  },
  whatsApp: {
    url: process.env.WHATSAPP_API_URL,
    token: process.env.WHATSAPP_TOKEN_PERMANENT,
    verifyToken: process.env.WHATSAPP_VERIFY_TOKEN,
    phoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID,
  },
  azure: {
    storageConnectionString: process.env.AZURE_STORAGE_CONNECTION_STRING,
    containerName: process.env.AZURE_STORAGE_CONTAINER_NAME,
  },
  llm: {
    openAiApiKey: process.env.OPENAI_API_KEY,
    model: process.env.LLM_MODEL || "gpt-4o-mini",
    embeddingModel: process.env.EMBEDDING_MODEL || "text-embedding-3-small",
    maxClarificationTurns: maxClarificationTurns,
  },
};
