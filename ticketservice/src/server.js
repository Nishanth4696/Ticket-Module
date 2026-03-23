/**
 * @module Application.Bootstrap.Server
 * @description Service bootstrap for starting the HTTP server. Layer:
 * application bootstrap. Depends on Config.EnvConfig, Config.DB, and
 * Interfaces.HTTP.Application. Used as the runtime entrypoint.
 */
import app from "./app.js";
import { config } from "./config/config.js";
import { connectDB } from "./config/db.js";
import { logger } from "./shared/logger.js";
import { createSampleTicket } from "./utils/seed.util.js";
//import { connectRedis } from "./config/redis.js";

const PORT = config.port || 3000;

/**
 * Starts the HTTP server after database connection is established.
 * @function startServer
 * @name startServer
 * @memberof module:Application.Bootstrap.Server
 * @async
 * @returns {Promise<void>}
 */
const startServer = async () => {
  try {
    await connectDB();
    //await connectRedis();

    // Create sample ticket if it doesn't exist
    await createSampleTicket();

    app.listen(PORT, () => {
      logger.info("Server running", { port: PORT });
    });
  } catch (err) {
    logger.error("Server failed to start", { err: err.message });
    process.exit(1);
  }
};

startServer();
