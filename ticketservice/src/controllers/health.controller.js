/**
 * Health controller module.
 * @module Interfaces.HTTP.Controllers.HealthController
 * @description Controller for health endpoints. Layer: interfaces/http.
 * Depends on Express request/response objects. Used by
 * Interfaces.HTTP.Routes.HealthRoutes.
 */

/**
 * Returns service health status.
 * @function health
 * @name health
 * @memberof module:Interfaces.HTTP.Controllers.HealthController
 * @description Handles GET /api/health and returns service status.
 * @param {Object} req
 * @param {Object} res
 * @returns {void} No return value.
 * HTTP GET /api/health
 * Response: 200 with { status, service, timestamp }.
 */
export const health = (req, res) => {
  res.status(200).json({
    status: "ok",
    service: "ticketservice",
    timestamp: new Date().toISOString(),
  });
};
