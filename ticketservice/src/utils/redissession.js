/**
 * @module Shared.Utils.RedisSession
 * @description Redis-backed session helpers for WhatsApp conversations.
 * Layer: shared utils. Depends on Config.Redis and session constants. Used by
 * Application.Services.WhatsappWebhookService.
 */

import { redis } from "../config/redis.js";
import {
  WHATSAPP_SESSION_PREFIX,
  WHATSAPP_SESSION_TTL_SECONDS,
} from "./whatsapp-session.constants.js";

/**
 * Shape of a WhatsApp conversation session stored in Redis.
 * @typedef {Object} WhatsappSession
 * @property {string} state Current state machine state.
 * One of: START | WAIT_PROJECT_NAME | WAIT_ISSUE_DESCRIPTION |
 * WAIT_LLM_CLARIFICATION | WAIT_TICKET_ID | WAIT_ATTACHMENT.
 * @property {string} [company_name] Company name resolved from phone lookup.
 * @property {string} [project_name] Project name provided by the customer.
 * @property {string} [issue_description] Sanitised issue description.
 * @property {Array<{role: string, content: string}>} [llm_conversation]
 * Ordered array of assistant/user turns collected during LLM clarification.
 * Populated only when state is WAIT_LLM_CLARIFICATION.
 * @property {number} [llm_turn_count] Number of clarification turns completed so far.
 * @property {string[]} [attachments] Local file paths of downloaded attachment images.
 * @property {boolean} [expecting_more] Whether the customer indicated more screenshots are coming.
 * @property {string|null} [created_user_email] Customer email resolved from phone lookup.
 */

/**
 * Gets a WhatsApp session for a phone number.
 * @function getWhatsappSession
 * @name getWhatsappSession
 * @memberof module:Shared.Utils.RedisSession
 * @async
 * @param {string} phone Phone number in E.164 format.
 * @returns {Promise<Object|null>} Session data or null when not found.
 */
export const getWhatsappSession = async (phone) => {
  const data = await redis.get(`${WHATSAPP_SESSION_PREFIX}${phone}`);
  return data ? JSON.parse(data) : null;
};

/**
 * Creates a new WhatsApp session for a phone number.
 * @function createWhatsappSession
 * @name createWhatsappSession
 * @memberof module:Shared.Utils.RedisSession
 * @async
 * @param {string} phone Phone number in E.164 format.
 * @param {Object} data Initial session data.
 * @returns {Promise<void>} Resolves when session is created.
 */
export const createWhatsappSession = async (phone, data) => {
  await redis.set(
    `${WHATSAPP_SESSION_PREFIX}${phone}`,
    JSON.stringify(data),
    "EX",
    WHATSAPP_SESSION_TTL_SECONDS
  );
};

/**
 * Updates an existing WhatsApp session.
 * @function updateWhatsappSession
 * @name updateWhatsappSession
 * @memberof module:Shared.Utils.RedisSession
 * @async
 * @param {string} phone Phone number in E.164 format.
 * @param {Object} data Updated session data.
 * @returns {Promise<void>} Resolves when session is updated.
 */
export const updateWhatsappSession = async (phone, data) => {
  const existing = await getWhatsappSession(phone);
  const updated = { ...existing, ...data };

  await redis.set(
    `${WHATSAPP_SESSION_PREFIX}${phone}`,
    JSON.stringify(updated),
    "EX",
    WHATSAPP_SESSION_TTL_SECONDS
  );
};

/**
 * Appends a single LLM conversation turn to the session and increments the
 * turn counter. Creates the llm_conversation array and llm_turn_count fields
 * if they do not exist yet. TTL is refreshed on every call.
 *
 * @function appendLlmTurn
 * @name appendLlmTurn
 * @memberof module:Shared.Utils.RedisSession
 * @async
 * @param {string} phone Phone number in E.164 format.
 * @param {"assistant"|"user"} role Role of the message author.
 * @param {string} content Message content to append.
 * @returns {Promise<void>} Resolves when the session has been updated.
 */
export const appendLlmTurn = async (phone, role, content) => {
  const existing = await getWhatsappSession(phone);
  const currentHistory = Array.isArray(existing?.llm_conversation) ? existing.llm_conversation : [];
  const currentCount = typeof existing?.llm_turn_count === "number" ? existing.llm_turn_count : 0;

  const updated = {
    ...existing,
    llm_conversation: [...currentHistory, { role, content }],
    llm_turn_count: currentCount + 1,
  };

  await redis.set(
    `${WHATSAPP_SESSION_PREFIX}${phone}`,
    JSON.stringify(updated),
    "EX",
    WHATSAPP_SESSION_TTL_SECONDS
  );
};

/**
 * Deletes a WhatsApp session.
 * @function deleteWhatsappSession
 * @name deleteWhatsappSession
 * @memberof module:Shared.Utils.RedisSession
 * @async
 * @param {string} phone Phone number in E.164 format.
 * @returns {Promise<void>} Resolves when session is deleted.
 */
export const deleteWhatsappSession = async (phone) => {
  await redis.del(`${WHATSAPP_SESSION_PREFIX}${phone}`);
};
