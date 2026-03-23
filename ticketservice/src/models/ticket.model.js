/**
 * @module Infrastructure.Models.TicketModel
 * @description Data access layer for tickets. Layer: infrastructure/models.
 * Depends on Config.DB. Used by Application.Services.WhatsappWebhookService.
 */

import { getPool } from "../config/db.js";

/**
 * @typedef {Object} TicketCreateInput
 * @property {string} ticketId External ticket identifier.
 * @property {string} projectName Project name.
 * @property {string} companyName Company name.
 * @property {string} issueDescription Issue description.
 * @property {string[]} attachmentUrls Attachment URLs.
 * @property {string|null} createdUserNumber Creator phone number.
 * @property {string|null} createdUserEmail Creator email address.
 * @property {string} status Ticket status.
 * @property {string} [channel='whatsapp'] Communication channel (whatsapp, email, web, api, phone).
 */

/**
 * Inserts a ticket record into the database.
 * @function createTicket
 * @name createTicket
 * @memberof module:Infrastructure.Models.TicketModel
 * @async
 * @param {TicketCreateInput} input Ticket payload to persist.
 * @returns {Promise<Object>} Inserted ticket row.
 */
export const createTicket = async (input) => {
  const pool = getPool();

  const query = `
    INSERT INTO tickets (
      ticket_id,
      project_name,
      company_name,
      issue_description,
      attachment_urls,
      created_user_number,
      created_user_email,
      status,
      channel
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
    RETURNING *
  `;

  const values = [
    input.ticketId,
    input.projectName,
    input.companyName,
    input.issueDescription,
    input.attachmentUrls,
    input.createdUserNumber,
    input.createdUserEmail,
    input.status,
    input.channel || "whatsapp", // Default to whatsapp for backwards compatibility
  ];

  const result = await pool.query(query, values);
  return result.rows[0];
};

/**
 * Gets ticket count by company name.
 * @function getTicketCountByCompany
 * @name getTicketCountByCompany
 * @memberof module:Infrastructure.Models.TicketModel
 * @async
 * @param {string} companyName Company name to filter tickets.
 * @returns {Promise<number>} Count of tickets for the specified company.
 */
export const getTicketCountByCompany = async (companyName) => {
  const pool = getPool();

  const query = `
    SELECT COUNT(*) AS count
    FROM tickets
    WHERE company_name = $1
  `;

  const values = [companyName];

  const result = await pool.query(query, values);
  return parseInt(result.rows[0].count, 10);
};

/**
 * Gets all tickets.
 * @function getAllTickets
 * @name getAllTickets
 * @memberof module:Infrastructure.Models.TicketModel
 * @async
 * @returns {Promise<Object[]>} Array of ticket objects.
 */
export const getAllTickets = async () => {
  const pool = getPool();

  const query = `SELECT * FROM tickets ORDER BY created_at DESC`;
  const result = await pool.query(query);
  return result.rows;
};

/**
 * Gets a single ticket by its external ticket ID.
 * @function getSingleTicket
 * @name getSingleTicket
 * @memberof module:Infrastructure.Models.TicketModel
 * @async
 * @param {string} ticketId External ticket identifier.
 * @returns {Promise<Object|null>} Ticket object if found, otherwise null.
 */
export const getSingleTicket = async (ticketId) => {
  const pool = getPool();

  const query = `SELECT * FROM tickets WHERE ticket_id = $1`;
  const values = [ticketId];

  const result = await pool.query(query, values);
  return result.rows[0] || null;
};

/** * Updates the status of a ticket by its external ticket ID.
 * @function updateTicketStatusById
 * @name updateTicketStatusById
 * @memberof module:Infrastructure.Models.TicketModel
 * @async
 * @param {string} ticketId External ticket identifier.
 * @param {string} status New status to set for the ticket.
 * @returns {Promise<Object|null>} Updated ticket object if found, otherwise null.
 */
export const updateTicketStatusById = async (ticketId, status) => {
  const pool = getPool();

  const query = `
    UPDATE tickets
    SET status = $1
    WHERE ticket_id = $2
    RETURNING *
  `;

  const values = [status, ticketId];

  const result = await pool.query(query, values);
  return result.rows[0] || null;
};

/**
 * Get company details from the phonenumber
 * @function getCompanyDetailsByPhoneNumber
 * @name getCompanyDetailsByPhoneNumber
 * @memberof module:Infrastructure.Models.TicketModel
 * @async
 * @param {string} phoneNumber Phone number to search for.
 * @returns {Promise<Object|null>} Object containing company details if found, otherwise null.
 */
export const getCompanyDetailsByPhoneNumber = async (phoneNumber) => {
  const pool = getPool();

  // Strip leading country code by taking the last 10 digits
  const localNumber = phoneNumber.slice(-10);
  const query = `SELECT * FROM users WHERE phone = $1`;
  const values = [localNumber];

  const result = await pool.query(query, values);
  return result.rows[0] || null;
};
