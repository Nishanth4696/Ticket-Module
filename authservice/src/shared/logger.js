/**
 * @module Shared.Utils.Logger
 * @description Structured logging utility. Layer: shared utils. Depends on
 * console output only. Used by application, config, and controllers.
 */

/**
 * Writes a structured log entry.
 * @function log
 * @name log
 * @memberof module:Shared.Utils.Logger
 * @param {string} level Log severity level.
 * @param {string} message Log message.
 * @param {Object} meta Additional metadata for the log entry.
 * @returns {void} No return value.
 */
const log = (level, message, meta = {}) => {
  const entry = {
    level,
    message,
    timestamp: new Date().toISOString(),
    ...meta,
  };

  const output = JSON.stringify(entry);

  if (level === "error") {
    // eslint-disable-next-line no-console
    console.error(output);
    return;
  }

  // eslint-disable-next-line no-console
  console.log(output);
};

/**
 * Logger API for structured logs.
 * @name logger
 * @memberof module:Shared.Utils.Logger
 * @type {Object}
 */
export const logger = {
  /**
   * Writes an info log.
   * @function info
   * @name info
   * @memberof module:Shared.Utils.Logger
   * @param {string} message Log message.
   * @param {Object} meta Additional metadata for the log entry.
   * @returns {void} No return value.
   */
  info: (message, meta) => log("info", message, meta),
  /**
   * Writes a warning log.
   * @function warn
   * @name warn
   * @memberof module:Shared.Utils.Logger
   * @param {string} message Log message.
   * @param {Object} meta Additional metadata for the log entry.
   * @returns {void} No return value.
   */
  warn: (message, meta) => log("warn", message, meta),
  /**
   * Writes an error log.
   * @function error
   * @name error
   * @memberof module:Shared.Utils.Logger
   * @param {string} message Log message.
   * @param {Object} meta Additional metadata for the log entry.
   * @returns {void} No return value.
   */
  error: (message, meta) => log("error", message, meta),
};
