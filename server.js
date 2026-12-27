import "dotenv/config";
import mongoose from "mongoose";
import { connectRedis } from "./src/config/redis.js";

const PORT = process.env.PORT || 3400;

async function startServer() {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      maxPoolSize: 50,
      minPoolSize: 5,
    });

    console.log("MongoDB connected successfully");

    void connectRedis()
      .then(() => console.log("Redis connected successfully"))
      .catch((error) => console.error("Redis connection failed:", error));

    const { default: app } = await import("./src/app.js");

    // Start server
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
}

startServer();
