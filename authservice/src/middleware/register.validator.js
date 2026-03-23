/**
 * Registration validation middleware.
 * @module Middleware.RegisterValidator
 * @description Validation for registration requests. Layer: middleware. Depends
 * on express-validator and Errors.AppError. Used by Routes.AuthRoutes.
 */
import { body, validationResult } from "express-validator";
import { AppError } from "../errors/app.error.js";

/**
 * Validation rules for registration.
 * @name registerValidationRules
 * @memberof module:Middleware.RegisterValidator
 * @returns {Array} Validation rules.
 */
export const registerValidationRules = [
  body("company_name")
    .notEmpty()
    .withMessage("company name is required")
    .isString()
    .withMessage("company name must be a string"),
  body("user_name")
    .notEmpty()
    .withMessage("user name is required")
    .isString()
    .withMessage("user name must be a string"),
  body("email")
    .notEmpty()
    .withMessage("email is required")
    .isEmail()
    .withMessage("email must be valid"),

  body("password")
    .notEmpty()
    .withMessage("password is required")
    .isLength({ min: 8 })
    .withMessage("password must be at least 8 characters"),

  body("phone")
    .optional()
    .isString()
    .withMessage("phone must be a string")
    .isLength({ min: 10, max: 15 })
    .withMessage("phone must be between 10 and 15 digits")
    .matches(/^\d+$/)
    .withMessage("phone must contain only digits"),

  body("role")
    .notEmpty()
    .withMessage("role is required")
    .isString()
    .withMessage("role must be a string"),
];

/**
 * Validation rules for login.
 * @name loginValidationRules
 * @memberof module:Middleware.RegisterValidator
 * @returns {Array} Validation rules.
 */
export const loginValidationRules = [
  body("email")
    .if((value, { req }) => !req.body.phone)
    .notEmpty()
    .withMessage("email is required if phone is not provided")
    .isEmail()
    .withMessage("email must be valid"),
  body("phone")
    .if((value, { req }) => !req.body.email)
    .notEmpty()
    .withMessage("phone is required if email is not provided")
    .isString()
    .withMessage("phone must be a string")
    .isLength({ min: 10, max: 15 })
    .withMessage("phone must be between 10 and 15 digits")
    .matches(/^\d+$/)
    .withMessage("phone must contain only digits"),
  body("password")
    .notEmpty()
    .withMessage("password is required")
    .isLength({ min: 8 })
    .withMessage("password must be at least 8 characters"),
];

/**
 * Validates request and forwards errors.
 * @function validate
 * @name validate
 * @memberof module:Middleware.RegisterValidator
 * @param {Object} req
 * @param {Object} res
 * @param {Function} next
 * @returns {void} No return value.
 */
export const validate = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const errorMessage = errors.array()[0].msg || "Validation error";
    return next(AppError(errorMessage, 400, "User Registration Validation Failed"));
  }

  return next();
};
