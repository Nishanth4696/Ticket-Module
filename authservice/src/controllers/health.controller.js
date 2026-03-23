/**
 * Health controller module.
 * @module Controllers.HealthController
 * @description Controller for health endpoints. Layer: controllers. Depends on
 * Express types only. Used by Routes.HealthRoutes.
 */

/**
 * Returns service health status.
 * @function health
 * @name health
 * @memberof module:Controllers.HealthController
 * @description Handles GET /api/health and returns service status.
 * @param {Object} req
 * @param {Object} res
 * @returns {void} No return value.
 */
export const health = (req, res) => {
  res.status(200).json({
    status: "ok",
    service: "authservice",
    timestamp: new Date().toISOString(),
  });
};
