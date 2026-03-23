/**
 * @module Config.Redis
 * @description Redis connection setup. Layer: config. Depends on ioredis and
 * Config.EnvConfig. Used by Shared.Utils.RedisSession and WhatsApp utilities.
 */

import Redis from "ioredis";

import { config } from "./config.js";

const redisOptions = {
  host: config.redis.host,
  port: config.redis.port,
};

/**
 * Redis client instance.
 * @name redis
 * @memberof module:Config.Redis
 * @type {import("ioredis").Redis}
 */
export const redis = new Redis(redisOptions);
