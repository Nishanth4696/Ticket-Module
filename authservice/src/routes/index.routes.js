/**
 * API root route aggregator.
 * @module Routes.IndexRoutes
 * @description Aggregates API routes. Layer: routes. Depends on Routes.AuthRoutes
 * and Routes.HealthRoutes. Used by App.Application.
 */
import express from "express";
import authRoutes from "./auth.routes.js";
import healthRoutes from "./health.routes.js";
import userRoutes from "./user.routes.js";

/**
 * API router instance.
 * @name router
 * @memberof module:Routes.IndexRoutes
 * @returns {Object} Express router instance.
 */
const router = express.Router();

router.use("/auth", authRoutes);
router.use("/health", healthRoutes);
router.use("/users", userRoutes);

export default router;
