/**
 * @module Infrastructure.Services.DownloadWhatsappMedia
 * @description Infrastructure service that retrieves media files from the
 * WhatsApp API and stores them locally. Layer: infrastructure services.
 * Depends on Axios, filesystem, and Config.EnvConfig. Used by
 * Application.Services.WhatsappWebhookService.
 */

import axios from "axios";
import { promises as fs } from "fs";
import path from "path";
import { config } from "../config/config.js";
import { logger } from "../shared/logger.js";

// Fix: removed "image/jpg" (not a valid IANA MIME type, WhatsApp never sends it)
const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

// Fix: explicit map instead of splitting MIME string
// "image/jpeg".split("/")[1] → "jpeg" not "jpg" — inconsistent file naming
const MIME_TO_EXTENSION = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const MAX_MEDIA_BYTES = 5 * 1024 * 1024; // 5MB

/**
 * Downloads WhatsApp media and stores it under the uploads directory.
 * @function downloadWhatsAppMedia
 * @name downloadWhatsAppMedia
 * @memberof module:Infrastructure.Services.DownloadWhatsappMedia
 * @async
 * @param {string} mediaId WhatsApp media identifier.
 * @param {string} phone Sender phone number.
 * @returns {Promise<string>} Local file path to stored media.
 * @throws {Error} If media type is unsupported or download fails.
 */
export const downloadWhatsAppMedia = async (mediaId, phone) => {
  try {
    const mediaInfoUrl = `${config.whatsApp.url}/${mediaId}`;

    const mediaInfo = await axios.get(mediaInfoUrl, {
      headers: {
        Authorization: `Bearer ${config.whatsApp.token}`,
      },
    });

    const mediaUrl = mediaInfo.data.url;
    const mimeType = mediaInfo.data.mime_type;

    if (!ALLOWED_MIME_TYPES.has(mimeType)) {
      throw new Error(`Unsupported media type: ${mimeType}`);
    }

    const mediaFile = await axios.get(mediaUrl, {
      headers: {
        Authorization: `Bearer ${config.whatsApp.token}`,
      },
      responseType: "arraybuffer",
    });

    if (mediaFile.data?.byteLength > MAX_MEDIA_BYTES) {
      throw new Error("Media exceeds size limit");
    }

    const safePhone = String(phone).replace(/\D/g, "");
    if (!safePhone) {
      throw new Error("Invalid phone number");
    }

    // Fix: use explicit map instead of splitting MIME string
    const extension = MIME_TO_EXTENSION[mimeType];
    const fileName = `${safePhone}_${Date.now()}.${extension}`;

    const uploadDir = path.resolve("uploads");
    const userUploadDir = path.join(uploadDir, safePhone);
    await fs.mkdir(userUploadDir, { recursive: true });

    const filePath = path.join(userUploadDir, fileName);
    await fs.writeFile(filePath, mediaFile.data);

    return filePath;
  } catch (error) {
    logger.error("Media download failed", {
      err: error.response?.data || error.message,
    });
    throw error;
  }
};
