/**
 * @module Shared.Utils.WhatsappSessionConstants
 * @description Shared constants for WhatsApp session storage. Layer: shared
 * utils. Depends on no external modules. Used by Shared.Utils.RedisSession.
 */

/**
 * Redis key prefix for WhatsApp session data.
 * @name WHATSAPP_SESSION_PREFIX
 * @memberof module:Shared.Utils.WhatsappSessionConstants
 * @type {string}
 */
export const WHATSAPP_SESSION_PREFIX = "whatsapp:session:";

/**
 * Default TTL for WhatsApp sessions, in seconds.
 * @name WHATSAPP_SESSION_TTL_SECONDS
 * @memberof module:Shared.Utils.WhatsappSessionConstants
 * @type {number}
 */
export const WHATSAPP_SESSION_TTL_SECONDS = 60 * 30;
