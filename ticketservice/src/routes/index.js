/**
 * API root route aggregator.
 * @module Interfaces.HTTP.Routes.IndexRoutes
 * @description Aggregates API routes. Layer: interfaces/http. Depends on
 * Interfaces.HTTP.Routes.HealthRoutes and Interfaces.HTTP.Routes.WhatsappRoutes.
 * Used by Interfaces.HTTP.Application.
 */
import express from "express";
import healthRoutes from "./health.routes.js";
import whatsappRouter from "./whatsapp.routes.js";
import ticketRouter from "./ticket.routes.js";

/**
 * API router instance.
 * @name router
 * @memberof module:Interfaces.HTTP.Routes.IndexRoutes
 * @returns {Object} Express router instance.
 */
const router = express.Router();

router.use("/health", healthRoutes);
router.use("/webhook", whatsappRouter);
router.use("/tickets", ticketRouter);

export default router;
