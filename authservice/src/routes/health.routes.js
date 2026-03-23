/**
 * Health route definitions.
 * @module Routes.HealthRoutes
 * @description Routes for health endpoints. Layer: routes. Depends on
 * Controllers.HealthController. Used by Routes.IndexRoutes.
 */
import express from "express";
import { health } from "../controllers/health.controller.js";

/**
 * Health router instance.
 * @name router
 * @memberof module:Routes.HealthRoutes
 * @returns {Object} Express router instance.
 */
const router = express.Router();

/**
 * Returns service health status.
 * @function GET /api/health
 * @name getHealth
 * @memberof module:Routes.HealthRoutes
 * @returns {object} 200 - JSON body with status, service, timestamp.
 */
router.get("/", health);

export default router;
