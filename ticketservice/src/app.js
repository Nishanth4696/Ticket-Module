/**
 * @module Interfaces.HTTP.Application
 * @description Express application assembly. Layer: interfaces/http. Depends on
 * Express, routes, and middleware. Used by Application.Bootstrap.Server.
 */
import express from "express";
import cors from "cors";
import router from "./routes/index.js";
import errorMiddleware from "./middleware/error.middleware.js";
/**
 * Express application instance configured with middleware and routes.
 * @name app
 * @memberof module:Interfaces.HTTP.Application
 * @returns {Object} Express application instance.
 */
const app = express();

app.use(cors());
app.use(express.json());

app.use("/api", router);
app.use(errorMiddleware);

export default app;
