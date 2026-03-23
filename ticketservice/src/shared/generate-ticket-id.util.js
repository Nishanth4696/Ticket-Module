/**
 * @module Shared.Utils.GenerateTicketId
 * @description Generates formatted ticket identifiers. Layer: shared utils.
 * Depends on no external modules. Used by Application.Services.WhatsappWebhookService.
 */

/**
 * Generates a ticket ID from company name and ticket count.
 * @function generateTicketId
 * @name generateTicketId
 * @memberof module:Shared.Utils.GenerateTicketId
 * @param {string} companyName Company name for code generation.
 * @param {number} companyTicketCount Current count of tickets for the company.
 * @returns {string} Generated ticket identifier.
 */
export const generateTicketId = (companyName, companyTicketCount) => {
  const companyCode = String(companyName || "")
    .replace(/[^a-zA-Z0-9]/g, "")
    .substring(0, 3)
    .toUpperCase();

  const count = String(companyTicketCount + 1).padStart(3, "0");

  const suffix = Math.random().toString(36).substring(2, 6).toUpperCase();

  return `TKT-${companyCode}-${count}-${suffix}`;
};
