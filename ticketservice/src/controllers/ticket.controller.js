/**
 * @module Controller.Ticket
 * @description Handles HTTP request/response for ticket endpoints.
 * Orchestrates flow between request and Model.Ticket.
 */

import { AppError } from "../errors/app.error.js";
import { getAllTickets, getSingleTicket, updateTicketStatusById } from "../models/ticket.model.js";
import { logger } from "../shared/logger.js";

/**
 * Fetches all tickets from the database
 * @function getTickets
 * @name getTickets
 * @memberof Controller.Ticket
 * @description Fetches all tickets from the database and returns them with
 * created_at converted to IST (Asia/Kolkata) timezone.
 *
 * @route GET /api/tickets
 * @access Public
 * @async
 *
 * @param {Object} req
 * @param {Object} res
 * @param {Object} next
 *
 * @returns {Promise<void>} 200 with an array  on success.
 * @throws {AppError} 500 if the database query fails.
 */
export const getTickets = async (req, res, next) => {
  try {
    // Fetch all tickets from the database using the model function
    const tickets = await getAllTickets();
    // Convert the created_at timestamp to IST timezone before sending the response
    const updatedTickets = tickets.map((ticket) => ({
      ...ticket,
      created_at: new Date(ticket.created_at).toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
      }),
    }));
    res.status(200).json(updatedTickets);
  } catch (error) {
    logger.error({ error }, "Failed to fetch tickets");
    next(error);
  }
};

/**
 * Fetches a ticket by ID from the database
 * @function getTicketById
 * @name getTicketById
 * @memberof Controller.Ticket
 * @description Fetches a ticket by ID from the database and returns it with
 * created_at converted to IST (Asia/Kolkata) timezone.
 *
 * @route GET /api/tickets/:ticketId
 * @access Public
 * @async
 *
 * @param {Object} req
 * @param {Object} res
 * @param {Object} next
 *
 * @returns {Promise<void>} 200 with the ticket details on success.
 * @throws {AppError} 404 if the ticket is not found.
 */
export const getTicketById = async (req, res, next) => {
  try {
    const { ticketId } = req.params;
    // Fetch the ticket from the database using the model function
    const ticket = await getSingleTicket(ticketId);
    // If the ticket is not found, throw a 404 error
    if (!ticket) {
      throw AppError("Ticket not Found", 404, "Get Ticket Failed:");
    }
    // Convert the created_at timestamp to IST timezone before sending the response
    const updatedTicket = {
      ...ticket,
      created_at: new Date(ticket.created_at).toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
      }),
    };
    res.status(200).json(updatedTicket);
  } catch (error) {
    logger.error({ error }, "Failed to fetch ticket by ID");
    next(error);
  }
};

/**
 * Updates the status of a ticket in the database
 * @function updateTicketStatus
 * @name updateTicketStatus
 * @memberof Controller.Ticket
 * @description Updates the status of a ticket in the database and returns the updated ticket details.
 * created_at converted to IST (Asia/Kolkata) timezone.
 *
 * @route PUT /api/tickets
 * @access Public
 * @async
 *
 * @param {Object} req
 * @param {Object} res
 * @param {Object} next
 *
 * @returns {Promise<void>} 200 with the ticket details on success.
 * @throws {AppError} 404 if the ticket is not found.
 */
export const updateTicketStatus = async (req, res, next) => {
  try {
    const { ticketId, status } = req.body;

    // Fetch the ticket using ticketId
    const ticket = await getSingleTicket(ticketId);
    // If the ticket is not found, throw a 404 error
    if (!ticket) {
      throw AppError("Ticket not Found", 404, "Update Ticket Status Failed:");
    }
    //if ticket is found and status is CLOSED then we cannot update the status and throw an error
    if (ticket.status === "CLOSED") {
      throw AppError(
        "Cannot update status of a closed ticket",
        400,
        "Update Ticket Status Failed:"
      );
    }
    // Update the ticket status in the database using the model function
    const updatedTicket = await updateTicketStatusById(ticketId, status);
    // If the update operation did not return an updated ticket, throw a 404 error
    if (!updatedTicket) {
      throw AppError("Ticket not Found", 404, "Update Ticket Status Failed:");
    }

    res.status(200).json({ message: "Ticket status updated successfully" });
  } catch (error) {
    logger.error({ error }, "Failed to update ticket status");
    next(error);
  }
};
