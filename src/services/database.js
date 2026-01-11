import mongoose from "mongoose";
import { logger } from "../utils/logger.js";

export async function connectDatabase() {
  const mongoUri = process.env.MONGODB_URI;
  
  if (!mongoUri) {
    logger.warn("⚠️ MONGODB_URI is not set. Database features will be disabled.");
    logger.warn("Set MONGODB_URI in .env to enable URL shortener and user tracking.");
    return false;
  }

  try {
    await mongoose.connect(mongoUri);
    logger.info("✅ Connected to MongoDB");

    mongoose.connection.on("error", (err) => {
      logger.error("MongoDB connection error:", err);
    });

    mongoose.connection.on("disconnected", () => {
      logger.warn("MongoDB disconnected. Attempting to reconnect...");
    });

    mongoose.connection.on("reconnected", () => {
      logger.info("✅ MongoDB reconnected");
    });

    return true;
  } catch (error) {
    logger.error("Failed to connect to MongoDB:", error.message);
    logger.warn("⚠️ Bot will continue without database features.");
    return false;
  }
}

export function isDatabaseConnected() {
  return mongoose.connection.readyState === 1;
}