/**
 * Express application composition module for MVC.
 * @module App.Application
 * @description Express app setup. Layer: application assembly. Depends on
 * Routes.IndexRoutes and Middleware.ErrorMiddleware. Used by App.Server for
 * startup.
 */
import express from "express";
import cors from "cors";
import routes from "./routes/index.routes.js";
import errorMiddleware from "./middleware/error.middleware.js";

/**
 * Express application instance configured with middleware and routes.
 * @name app
 * @memberof module:App.Application
 * @returns {Object} Express application instance.
 */
const app = express();

app.use(cors());
app.use(express.json());
app.use("/api", routes);
app.use(errorMiddleware);

export default app;
