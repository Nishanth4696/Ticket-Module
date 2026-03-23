/**
 * WhatsApp route definitions.
 * @module Interfaces.HTTP.Routes.WhatsappRoutes
 * @description Routes for WhatsApp endpoints. Layer: interfaces/http. Depends on
 * Interfaces.HTTP.Controllers.WhatsappController. Used by
 * Interfaces.HTTP.Routes.IndexRoutes.
 */
import express from "express";
import {
  receiveWhatsappWebhook,
  receiveWhatsappWebhookVerification,
} from "../controllers/whatsapp.controller.js";

/**
 * WhatsApp router instance.
 * @name whatsappRouter
 * @memberof module:Interfaces.HTTP.Routes.WhatsappRoutes
 * @returns {Object} Express router instance.
 */
const router = express.Router();

/**
 * Handles incoming WhatsApp webhook events from provider.
 * @function GET /api/whatsapp/webhook
 * @name receiveWhatsappWebhookVerification
 * @memberof module:Interfaces.HTTP.Routes.WhatsappRoutes
 * @returns {object} 200 - Verification challenge string.
 */
router.get("/whatsapp", receiveWhatsappWebhookVerification);

/**
 * Handles incoming WhatsApp messages from provider.
 * @function POST /api/whatsapp/webhook
 * @name receiveWhatsappWebhook
 * @memberof module:Interfaces.HTTP.Routes.WhatsappRoutes
 * @returns {object} 200 - Empty response acknowledging receipt.
 */
router.post("/whatsapp", receiveWhatsappWebhook);

export default router;
