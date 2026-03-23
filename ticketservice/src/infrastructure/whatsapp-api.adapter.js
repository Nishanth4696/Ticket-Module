/**
 * WhatsApp Business API adapter module.
 * @module Infrastructure.WhatsappApiAdapter
 * @description Adapter for WhatsApp Business API (Meta Graph API). Handles
 * sending messages, interactive buttons, and menus. Layer: infrastructure
 * (external API boundary). Depends on axios and Config.EnvConfig. Used by
 * Services.WhatsappWebhookService.
 */
import axios from "axios";
import { config } from "../config/config.js";
import { logger } from "../shared/logger.js";

// ─── Shared helpers ───────────────────────────────────────────────────────────

/**
 * Shared Axios config for all WhatsApp API calls.
 * @returns {{ headers: Object }}
 */
const whatsappHeaders = () => ({
  headers: {
    Authorization: `Bearer ${config.whatsApp.token}`,
    "Content-Type": "application/json",
  },
});

/**
 * Base WhatsApp messages URL.
 * @returns {string}
 */
const messagesUrl = () => `${config.whatsApp.url}/${config.whatsApp.phoneNumberId}/messages`;

// ─── Exported functions ───────────────────────────────────────────────────────

/**
 * Sends a welcome message with interactive buttons.
 * @function sendWhatsAppWelcomeMessage
 * @name sendWhatsAppWelcomeMessage
 * @memberof module:Shared.Utils.WhatsappWindowService
 * @async
 * @param {string} phoneNumber Sender phone number.
 * @param {string} welcomeText Custom welcome text to include in the message.
 * @returns {Promise<void>}
 * @throws {Error} If the WhatsApp API request fails.
 */
export const sendWhatsAppWelcomeMessage = async (phoneNumber, welcomeText) => {
  try {
    await axios.post(
      messagesUrl(),
      {
        messaging_product: "whatsapp",
        to: phoneNumber,
        type: "interactive",
        interactive: {
          type: "button",
          body: {
            text: welcomeText,
          },
          action: {
            buttons: [
              { type: "reply", reply: { id: "create_ticket", title: "Create Ticket" } },
              { type: "reply", reply: { id: "check_status", title: "Check Status" } },
              { type: "reply", reply: { id: "ask_question", title: "Ask Question" } },
            ],
          },
        },
      },
      whatsappHeaders()
    );
  } catch (error) {
    logger.error("Error sending welcome message", {
      err: error.response?.data || error.message,
    });
    throw error; // ✅ now consistent — caller decides how to handle
  }
};

/**
 * Sends a plain text message.
 * @function sendWhatsAppTextMessage
 * @name sendWhatsAppTextMessage
 * @memberof module:Shared.Utils.WhatsappWindowService
 * @async
 * @param {string} phoneNumber Sender phone number.
 * @param {string} message Message text to send.
 * @returns {Promise<void>}
 * @throws {Error} If the WhatsApp API request fails.
 */
export const sendWhatsAppTextMessage = async (phoneNumber, message) => {
  try {
    await axios.post(
      messagesUrl(),
      {
        messaging_product: "whatsapp",
        to: phoneNumber,
        type: "text",
        text: { body: message },
      },
      whatsappHeaders()
    );
  } catch (error) {
    logger.error("Error sending text message", {
      err: error.response?.data || error.message,
    });
    throw error; // ✅ now consistent
  }
};

/**
 * Sends an attachment prompt with Upload / Skip buttons.
 * @function sendAttachmentOptions
 * @name sendAttachmentOptions
 * @memberof module:Shared.Utils.WhatsappWindowService
 * @async
 * @param {string} phoneNumber Sender phone number.
 * @returns {Promise<void>}
 * @throws {Error} If the WhatsApp API request fails.
 */
export const sendAttachmentOptions = async (phoneNumber) => {
  try {
    await axios.post(
      messagesUrl(),
      {
        messaging_product: "whatsapp",
        to: phoneNumber,
        type: "interactive",
        interactive: {
          type: "button",
          body: { text: "Please upload a screenshot if available." },
          action: {
            buttons: [
              { type: "reply", reply: { id: "upload_attachment", title: "Upload Screenshot" } },
              { type: "reply", reply: { id: "skip_attachment", title: "Skip" } },
            ],
          },
        },
      },
      whatsappHeaders()
    );
  } catch (error) {
    logger.error("Error sending attachment options", {
      err: error.response?.data || error.message,
    });
    throw error; // ✅ now consistent
  }
};

/**
 * Sends a follow-up menu after an attachment is received.
 * @function sendAttachmentMenu
 * @name sendAttachmentMenu
 * @memberof module:Shared.Utils.WhatsappWindowService
 * @async
 * @param {string} phoneNumber Sender phone number.
 * @returns {Promise<void>}
 * @throws {Error} If the WhatsApp API request fails.
 */
export const sendAttachmentMenu = async (phoneNumber) => {
  try {
    await axios.post(
      messagesUrl(),
      {
        messaging_product: "whatsapp",
        to: phoneNumber,
        type: "interactive",
        interactive: {
          type: "button",
          body: { text: "Attachment received. You can upload more or finish." },
          action: {
            buttons: [
              { type: "reply", reply: { id: "upload_more", title: "Upload More" } },
              { type: "reply", reply: { id: "done_attachment", title: "Done" } },
            ],
          },
        },
      },
      whatsappHeaders()
    );
  } catch (error) {
    logger.error("Error sending attachment menu", {
      err: error.response?.data || error.message,
    });
    throw error; // already threw — kept as-is
  }
};

/**
 * Sends an invalid option prompt.
 * Fix: previously wrapped sendWhatsAppTextMessage which swallowed errors,
 * making this catch block unreachable. Now that sendWhatsAppTextMessage
 * rethrows, this catch will correctly fire if the API call fails.
 * @function sendInvalidOptionMessage
 * @name sendInvalidOptionMessage
 * @memberof module:Shared.Utils.WhatsappWindowService
 * @async
 * @param {string} phoneNumber Sender phone number.
 * @returns {Promise<void>}
 * @throws {Error} If the WhatsApp API request fails.
 */
export const sendInvalidOptionMessage = async (phoneNumber) => {
  try {
    await sendWhatsAppTextMessage(
      phoneNumber,
      "⚠️ Invalid option. Please select one of the menu options."
    );
  } catch (error) {
    logger.error("Error sending invalid option message", {
      err: error.response?.data || error.message,
    });
    throw error; // ✅ catch now reachable since sendWhatsAppTextMessage rethrows
  }
};
