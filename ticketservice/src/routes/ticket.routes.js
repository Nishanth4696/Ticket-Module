/**
 * Ticket route definitions.
 * @module Interfaces.HTTP.Routes.TicketRoutes
 * @description Routes for ticket endpoints. Layer: interfaces/http. Depends on
 * Interfaces.HTTP.Controllers.TicketController. Used by
 * Interfaces.HTTP.Routes.IndexRoutes.
 */
import express from "express";
import { getTicketById, getTickets, updateTicketStatus } from "../controllers/ticket.controller.js";
import {
  getTicketByIdValidationRules,
  updateTicketStatusValidationRules,
  validate,
} from "../middleware/ticket.validator.js";

/**
 * Ticket router instance.
 * @name ticketRouter
 * @memberof module:Interfaces.HTTP.Routes.TicketRoutes
 * @returns {Object} Express router instance.
 */
const router = express.Router();

/**
 * Get all tickets.
 * @function GET /api/tickets
 * @name get
 * @memberof module:Interfaces.HTTP.Routes.TicketRoutes
 * @returns {object} 200 - List of all tickets.
 */
router.get("/", getTickets);

/**
 * Get a ticket by ID.
 * @function GET /api/tickets/:ticketId
 * @name getById
 * @memberof module:Interfaces.HTTP.Routes.TicketRoutes
 * @returns {object} 200 - Ticket details.
 * @returns {object} 404 - Ticket not found.
 */
router.get("/:ticketId", getTicketByIdValidationRules, validate, getTicketById);

/**
 * Update a ticket's status.
 * @function PUT /api/tickets
 * @name updateStatus
 * @memberof module:Interfaces.HTTP.Routes.TicketRoutes
 * @returns {object} 200 - Updated ticket details.
 * @returns {object} 404 - Ticket not found.
 */
router.put("/", updateTicketStatusValidationRules, validate, updateTicketStatus);
export default router;
