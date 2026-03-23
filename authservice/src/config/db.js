/**
 * Database connection configuration for MVC services.
 * @module Config.DB
 * @description PostgreSQL connection setup. Layer: config. Depends on pg and
 * config. Used by Models.UserModel and App.Server.
 */
import pkg from "pg";

import { config } from "./config.js";
import { logger } from "../shared/logger.js";

const { Pool } = pkg;

let pool;

/**
 * Establishes the PostgreSQL connection pool.
 * @function connectDB
 * @name connectDB
 * @memberof module:Config.DB
 * @async
 * @returns {Promise<void>} Resolves when the pool is ready.
 */
export const connectDB = async () => {
  try {
    pool = new Pool({
      connectionString: config.databaseUrl,
    });

    await pool.query("SELECT 1"); // Simple query to verify connectivity
    logger.info("Database connection established successfully");
  } catch (error) {
    logger.error(`Database connection failed: ${error.message}`, { error });
    throw error;
  }
};

/**
 * Returns the initialized connection pool.
 * @function getPool
 * @name getPool
 * @memberof module:Config.DB
 * @returns {Object} PostgreSQL connection pool.
 */
export const getPool = () => {
  if (!pool) {
    throw new Error("Database not initialized. Call connectDB() first.");
  }
  return pool;
};
