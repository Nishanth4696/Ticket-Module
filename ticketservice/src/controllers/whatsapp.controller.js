/**
 * @module Interfaces.HTTP.Controllers.WhatsappController
 * @description HTTP controller for WhatsApp API integration. Layer:
 * interfaces/http. Depends on Express request/response objects, Config.EnvConfig,
 * and Application.Services.WhatsappWebhookService. Used by
 * Interfaces.HTTP.Routes.WhatsappRoutes.
 */

import { config } from "../config/config.js";
import { handleIncomingWhatsappWebhook } from "../services/whatsapp-webhook.service.js";
import { logger } from "../shared/logger.js";

/**
 * Handles WhatsApp webhook verification requests from provider.
 * @function receiveWhatsappWebhookVerification
 * @name receiveWhatsappWebhookVerification
 * @memberof module:Interfaces.HTTP.Controllers.WhatsappController
 * @async
 * @param {Object} req Express request object.
 * @param {Object} res Express response object.
 * @returns {Promise<Object>} Sends verification challenge or error status.
 * @throws {Error} If webhook verification fails unexpectedly.
 * @description
 * HTTP GET /api/webhook/whatsapp
 * Request Query: hub.mode, hub.verify_token, hub.challenge
 * Response: 200 with challenge string, 403 when token is invalid, 500 on error.
 */
export const receiveWhatsappWebhookVerification = async (req, res) => {
  try {
    // Extract the mode, token, and challenge from the query parameters of the incoming request
    const mode = req.query["hub.mode"];
    const token = req.query["hub.verify_token"];
    const challenge = req.query["hub.challenge"];
    // Check if the mode is "subscribe" and the token matches the expected verification token from the configuration
    if (mode === "subscribe" && token === config.whatsApp.verifyToken) {
      logger.info("Webhook verified");
      return res.status(200).send(challenge);
    }

    res.sendStatus(403);
  } catch (error) {
    logger.error("Webhook verification error", { err: error.message });
    res.sendStatus(500);
  }
};

/**
 * Handles incoming WhatsApp messages from provider.
 * @function receiveWhatsappWebhook
 * @name receiveWhatsappWebhook
 * @memberof module:Interfaces.HTTP.Controllers.WhatsappController
 * @async
 * @param {Object} req Express request object.
 * @param {Object} res Express response object.
 * @returns {Promise<Object>} Empty response acknowledging receipt.
 * @throws {Error} If webhook payload processing fails.
 * @description
 * HTTP POST /api/webhook/whatsapp
 * Request Body: WhatsApp webhook payload as provided by the provider.
 * Response: 200 when accepted, 500 on processing error.
 */
export const receiveWhatsappWebhook = async (req, res) => {
  try {
    const { statusCode } = await handleIncomingWhatsappWebhook(req.body);
    return res.sendStatus(statusCode);
  } catch (error) {
    logger.error("Webhook processing error", { err: error.message });

    res.sendStatus(500);
  }
};
