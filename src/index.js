import dotenv from "dotenv";

// Load environment variables FIRST before any other imports
dotenv.config();

// Dynamic imports to ensure env vars are loaded first
const { client } = await import("./bot.js");
const { connectDatabase } = await import("./services/database.js");
const { startServer } = await import("./server.js");
const { logger } = await import("./utils/logger.js");

// Connect to MongoDB
await connectDatabase();

// Start web server for URL redirects
startServer();

// Login to Discord
client.login(process.env.DISCORD_TOKEN).catch((error) => {
  logger.error("Failed to login:", error);
  process.exit(1);
});

// Handle process termination
process.on("SIGINT", async () => {
  logger.info("Shutting down gracefully...");
  client.destroy();
  process.exit(0);
});