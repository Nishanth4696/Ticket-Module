/**
 * Service bootstrap module for starting the HTTP server.
 * @module App.Server
 * @description Service bootstrap module responsible for starting the HTTP
 * server. Layer: application bootstrap. Depends on Config.DB and App.Application.
 * Used as the runtime entrypoint.
 */
import { logger } from "./shared/logger.js";
import app from "./app.js";
import { config } from "./config/config.js";
import { connectDB } from "./config/db.js";
import { createSampleUser } from "./utils/seed.util.js";

const PORT = config.port || 3000;

/**
 * Starts the HTTP server after database connection is established.
 * @function startServer
 * @name startServer
 * @memberof module:App.Server
 * @async
 * @returns {Promise<void>}
 */
const startServer = async () => {
  try {
    // Connect to the database before starting the server
    await connectDB();

    // Create sample user if it doesn't exist
    await createSampleUser();

    app.listen(PORT, () => {
      logger.info(`Server running on port ${PORT}`);
    });
  } catch (err) {
    logger.error("Server failed to start:", { error: err });
    process.exit(1);
  }
};

startServer();
