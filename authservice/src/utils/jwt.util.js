/**
 * JWT utility module.
 * @module Utils.JwtUtil
 * @description JWT helpers for token creation. Layer: utils. Depends on
 * jsonwebtoken and environment configuration. Used by Controllers.AuthController.
 */
import jwt from "jsonwebtoken";
import { config } from "../config/config.js";
/**
 * Creates an access token.
 * @function createAccessToken
 * @name createAccessToken
 * @memberof module:Utils.JwtUtil
 * @param {Object} payload
 * @param {string} [secret=config.jwtSecret]
 * @param {Object} [options]
 * @returns {string} Signed JWT token.
 */
export const createAccessToken = (payload, secret = config.jwtSecret, options = {}) => {
  return jwt.sign(payload, secret, { expiresIn: "1h", ...options });
};
