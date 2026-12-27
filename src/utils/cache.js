import { redisClient } from "../config/redis.js";

async function getCache(key) {
  try {
    const data = await redisClient.get(key);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.log("Redis GET error:", error);
    return null;
  }
}

async function setCache(key, data, ttl = 60) {
  try {
    await redisClient.set(key, JSON.stringify(data), { EX: ttl });
  } catch (error) {
    console.log("Redis SET error:", error);
  }
}

export { getCache, setCache };
