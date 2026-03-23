/**
 * @module Config.DB
 * @description PostgreSQL connection setup. Layer: config. Depends on pg and
 * Config.EnvConfig. Used by App.Server and models.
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

    await pool.query("SELECT 1");
    logger.info("Database connected successfully");
  } catch (error) {
    logger.error("Database connection failed", { err: error.message });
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
