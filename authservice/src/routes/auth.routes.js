/**
 * Authentication route definitions.
 * @module Routes.AuthRoutes
 * @description Routes for auth endpoints. Layer: routes. Depends on
 * Controllers.AuthController and Middleware.RegisterValidator. Used by
 * Routes.IndexRoutes.
 */
import express from "express";
import { register, login } from "../controllers/auth.controller.js";
import {
  registerValidationRules,
  loginValidationRules,
  validate,
} from "../middleware/register.validator.js";

/**
 * Auth router instance.
 * @name router
 * @memberof module:Routes.AuthRoutes
 * @returns {Object} Express router instance.
 */
const router = express.Router();

/**
 * Registers a new user.
 * @function POST /api/auth/register
 * @name registerUser
 * @memberof module:Routes.AuthRoutes
 * @returns {object} 201 - JSON body with user details.
 */
router.post("/register", registerValidationRules, validate, register);

/**
 * Login a new user.
 * @function POST /api/auth/login
 * @name loginUser
 * @memberof module:Routes.AuthRoutes
 * @returns {object} 200 - JSON body with user details and JWT token.
 */
router.post("/login", loginValidationRules, validate, login);

/**
 */

export default router;
