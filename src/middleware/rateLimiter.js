import { rateLimit } from "express-rate-limit";
import { RedisStore } from "rate-limit-redis";
import { redisClient } from "../config/redis.js";

const redisStore = redisClient.isReady
  ? new RedisStore({
      sendCommand: (...args) => redisClient.sendCommand(args),
    })
  : undefined;

const apiLimiter = rateLimit({
  windowMs: 60 * 1000,

  limit: 100,

  standardHeaders: "draft-8",
  legacyHeaders: false,

  ...(redisStore ? { store: redisStore } : {}),

  message: {
    success: false,
    message: "Too many requests. Please try again later.",
  },
});

export { apiLimiter };
