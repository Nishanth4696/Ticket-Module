/**
 * Ticket validation middleware.
 * @module Middleware.TicketValidator
 * @description Validation for ticket-related requests. Layer: middleware. Depends
 * on express-validator and Errors.AppError. Used by Routes.TicketRoutes.
 */
import { body, param, validationResult } from "express-validator";
import { AppError } from "../errors/app.error.js";

/**
 * Validation rules for getting a ticket by ID (URL parameter).
 * @name getTicketByIdValidationRules
 * @memberof module:Middleware.TicketValidator
 * @returns {Array} Validation rules.
 */
export const getTicketByIdValidationRules = [
  param("ticketId")
    .notEmpty()
    .withMessage("Ticket Id is required")
    .isString()
    .withMessage("Ticket Id must be a string")
    .isLength({ max: 20 })
    .withMessage("Ticket Id must not exceed 20 characters")
    .trim(),
];

/**
 * Validation rules for updating ticket status.
 * @name updateTicketStatusValidationRules
 * @memberof module:Middleware.TicketValidator
 * @returns {Array} Validation rules.
 */
export const updateTicketStatusValidationRules = [
  body("ticketId")
    .notEmpty()
    .withMessage("Ticket Id is required")
    .isString()
    .withMessage("Ticket Id must be a string")
    .isLength({ max: 20 })
    .withMessage("Ticket Id must not exceed 20 characters")
    .trim(),

  body("status")
    .notEmpty()
    .withMessage("Status is required")
    .isString()
    .withMessage("Status must be a string")
    .isIn(["OPEN", "IN PROGRESS", "CLOSED"])
    .withMessage("Select a valid status")
    .trim(),
];

/**
 * Middleware to validate request and throw errors if validation fails.
 * @function validate
 * @name validate
 * @memberof module:Middleware.TicketValidator
 * @param {Object} req Express request object.
 * @param {Object} res Express response object.
 * @param {Function} next Express next middleware function.
 * @throws {AppError} 400 if validation fails.
 */
export const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const errorMessages = errors.array().map((error) => error.msg);
    throw AppError(errorMessages.join(", "), 400, "Validation Error:");
  }
  next();
};
