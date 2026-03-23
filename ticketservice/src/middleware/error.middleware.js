/**
 * Error handling middleware module.
 * @module Middleware.ErrorMiddleware
 * @description Centralized error handler. Layer: middleware. Depends on Express
 * error signature. Used by App.Application.
 */

/**
 * Express error middleware for normalized error responses.
 * @function errorMiddleware
 * @name errorMiddleware
 * @memberof module:Middleware.ErrorMiddleware
 * @description Handles errors and returns safe responses.
 * @param {Error} err
 * @param {Object} req
 * @param {Object} res
 * @param {Function} _next
 * @returns {void} No return value.
 */
export default function errorMiddleware(err, req, res, _next) {
  res.status(err.statusCode || 500).json({
    title: err.title || "Server Error",
    msg: err.message || "Internal Server Error",
  });
}
