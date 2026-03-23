/**
 * User Management route definitions.
 * @module Routes.UserRoutes
 * @description Routes for user management endpoints. Layer: routes. Depends on
 * Controllers.UserController and Middleware.UserValidator. Used by
 * Routes.IndexRoutes.
 */
import express from "express";
import { getAllUsers } from "../controllers/user.controller.js";

/**
 * User router instance.
 * @name router
 * @memberof module:Routes.UserRoutes
 * @returns {Object} Express router instance.
 */
const router = express.Router();

/**
 * Retrieves a list of all users.
 * @function GET /api/users
 * @name getAllUsers
 * @memberof module:Routes.UserRoutes
 * @returns {object} 200 - JSON array of user objects.
 */
router.get("/", getAllUsers);

export default router;
