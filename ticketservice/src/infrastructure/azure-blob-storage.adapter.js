/**
 * @module Utils.AzureBlobUtil
 * @description Utility module for Azure Blob Storage operations.
 * Layer: utils. Depends on @azure/storage-blob and Config.EnvConfig.
 * Used by Application.Services.WhatsappWebhookService.
 */

import { BlobServiceClient } from "@azure/storage-blob";
import { promises as fs } from "fs";
import path from "path";
import { config } from "../config/config.js";
import { AppError } from "../errors/app.error.js";
import { logger } from "../shared/logger.js";

/** @type {import("@azure/storage-blob").ContainerClient | null} */
let _containerClient = null;

/**
 * Returns the shared ContainerClient, creating and initialising it on the
 * first call (lazy singleton). Container existence is guaranteed via
 * `createIfNotExists()` which runs exactly once per process lifetime.
 * @function getContainerClient
 * @name getContainerClient
 * @memberof module:Utils.AzureBlobUtil
 * @async
 * @returns {Promise<import("@azure/storage-blob").ContainerClient>} Initialised container client.
 * @throws {AppError} 500 if Azure configuration environment variables are missing.
 */
const getContainerClient = async () => {
  if (_containerClient) return _containerClient;

  if (!config.azure.storageConnectionString) {
    throw AppError("Azure Storage connection string not configured", 500, "configuration error");
  }

  if (!config.azure.containerName) {
    throw AppError("Azure Storage container name not configured", 500, "configuration error");
  }

  const blobServiceClient = BlobServiceClient.fromConnectionString(
    config.azure.storageConnectionString
  );
  const containerClient = blobServiceClient.getContainerClient(config.azure.containerName);

  // createIfNotExists is idempotent — run once at first use so startup paths
  // can also call getContainerClient() to pre-warm the connection.
  await containerClient.createIfNotExists();

  _containerClient = containerClient;
  logger.info("Azure Blob Storage container client initialised", {
    containerName: config.azure.containerName,
  });

  return _containerClient;
};

/**
 * Sanitizes a single Azure Blob virtual-directory segment to prevent path
 * traversal, unexpected nested folders, and log injection.
 *
 * Rules applied in order:
 * 1. Coerces value to string and strips ASCII control characters (U+0000–U+001F, U+007F).
 * 2. Trims surrounding whitespace.
 * 3. Rejects empty strings and the relative-traversal token "..".
 * 4. Applies `encodeURIComponent` so that "/", ".", spaces, and any other
 * special characters are percent-encoded, keeping the virtual-directory
 * hierarchy fully predictable and Azure-safe.
 * @function sanitizeBlobSegment
 * @name sanitizeBlobSegment
 * @memberof module:Utils.AzureBlobUtil
 * @param {string} segment Raw path segment (e.g. companyName or ticketId).
 * @param {string} label  Human-readable field name used in error messages.
 * @returns {string} Percent-encoded, safe path segment.
 * @throws {AppError} 400 if the segment is empty or is a traversal token.
 */
// eslint-disable-next-line no-control-regex
const CONTROL_CHARS_RE = /[\x00-\x1F\x7F]/g;

const sanitizeBlobSegment = (segment, label) => {
  const stripped = String(segment).replace(CONTROL_CHARS_RE, "").trim();

  if (!stripped || stripped === "..") {
    throw AppError(
      `Invalid blob path segment for "${label}": must be non-empty and must not be a traversal token`,
      400,
      "validation error"
    );
  }

  // encodeURIComponent percent-encodes "/", "..", spaces, and all other
  // characters outside the unreserved set, preventing virtual-directory injection.
  return encodeURIComponent(stripped);
};

/**
 * Uploads a file to Azure Blob Storage.
 * @function uploadFileToAzureBlob
 * @name uploadFileToAzureBlob
 * @memberof module:Utils.AzureBlobUtil
 * @async
 * @param {string} localFilePath Local file path to upload.
 * @param {string} companyName Company name for blob path organization.
 * @param {string} ticketId Ticket ID for blob path organization.
 * @returns {Promise<string>} Azure Blob Storage URL of uploaded file.
 * @throws {Error} If upload fails or configuration is missing.
 */
export const uploadFileToAzureBlob = async (localFilePath, companyName, ticketId) => {
  try {
    // Reuse the module-level singleton — BlobServiceClient construction and
    // createIfNotExists() are executed at most once per process lifetime.
    const containerClient = await getContainerClient();

    // Extract filename from local path and sanitize all three segments
    // independently before composing the blob name to prevent path traversal,
    // virtual-directory injection, and control-character log pollution.
    const fileName = path.basename(localFilePath);
    const safeCompany = sanitizeBlobSegment(companyName, "companyName");
    const safeTicketId = sanitizeBlobSegment(ticketId, "ticketId");
    const safeFileName = sanitizeBlobSegment(fileName, "fileName");

    // Construct blob path: companyname/ticketid/filename
    const blobName = `${safeCompany}/${safeTicketId}/${safeFileName}`;

    // Get block blob client
    const blockBlobClient = containerClient.getBlockBlobClient(blobName);

    // Determine content type based on file extension
    const ext = path.extname(fileName).toLowerCase();
    const contentTypeMap = {
      ".jpg": "image/jpeg",
      ".jpeg": "image/jpeg",
      ".png": "image/png",
      ".webp": "image/webp",
    };
    const contentType = contentTypeMap[ext] || "application/octet-stream";

    // Stream the file directly from disk via the SDK's uploadFile() method.
    // Unlike uploadData(), this never loads the full buffer into memory —
    // large attachments and concurrent uploads will not spike heap usage.
    await blockBlobClient.uploadFile(localFilePath, {
      blobHTTPHeaders: {
        blobContentType: contentType,
      },
    });

    logger.info("File uploaded to Azure Blob Storage", {
      blobName,
      companyName,
      ticketId,
    });

    // Return the blob URL
    return blockBlobClient.url;
  } catch (error) {
    logger.error("Failed to upload file to Azure Blob Storage", {
      err: error.message,
      localFilePath,
      companyName,
      ticketId,
    });
    throw error;
  }
};

/**
 * Uploads multiple files to Azure Blob Storage with per-file settlement.
 *
 * Uses `Promise.allSettled` so one failed upload does not abort the rest.
 * Successfully uploaded local files are deleted immediately; failed local
 * files are retained so the caller can retry or surface the error.
 * @function uploadMultipleFilesToAzureBlob
 * @name uploadMultipleFilesToAzureBlob
 * @memberof module:Utils.AzureBlobUtil
 * @async
 * @param {string[]} localFilePaths Array of local file paths to upload.
 * @param {string} companyName Company name for blob path organization.
 * @param {string} ticketId Ticket ID for blob path organization.
 * @returns {Promise<{
 * successful: Array<{localFilePath: string, url: string}>,
 * failed:     Array<{localFilePath: string, reason: string}>
 * }>} Per-file upload outcome. `successful` entries contain the Azure Blob
 * URL; `failed` entries contain the retained local path and error reason.
 */
export const uploadMultipleFilesToAzureBlob = async (localFilePaths, companyName, ticketId) => {
  const settlements = await Promise.allSettled(
    localFilePaths.map((filePath) => uploadFileToAzureBlob(filePath, companyName, ticketId))
  );

  const successful = [];
  const failed = [];

  for (let i = 0; i < settlements.length; i++) {
    const settlement = settlements[i];
    const localFilePath = localFilePaths[i];

    if (settlement.status === "fulfilled") {
      successful.push({ localFilePath, url: settlement.value });
      // Delete local file only after a confirmed successful Azure upload.
      // deleteLocalFile never throws — failures are warned and swallowed.
      await deleteLocalFile(localFilePath);
    } else {
      const reason = settlement.reason?.message ?? String(settlement.reason);
      failed.push({ localFilePath, reason });
      logger.warn("Batch upload: individual file failed, local file retained", {
        localFilePath,
        err: reason,
      });
    }
  }

  if (failed.length > 0) {
    logger.error("Batch upload completed with failures", {
      totalFiles: localFilePaths.length,
      successCount: successful.length,
      failureCount: failed.length,
      failures: failed.map((f) => ({ localFilePath: f.localFilePath, reason: f.reason })),
    });
  }

  return { successful, failed };
};

/**
 * Deletes a local file after successful upload to Azure.
 * @function deleteLocalFile
 * @name deleteLocalFile
 * @memberof module:Utils.AzureBlobUtil
 * @async
 * @param {string} filePath Local file path to delete.
 * @returns {Promise<void>}
 */
export const deleteLocalFile = async (filePath) => {
  try {
    await fs.unlink(filePath);
    logger.info("Local file deleted after Azure upload", { filePath });
  } catch (error) {
    logger.warn("Failed to delete local file", {
      err: error.message,
      filePath,
    });
    // Don't throw - file deletion failure shouldn't break the flow
  }
};
