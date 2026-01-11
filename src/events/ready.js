import { logger } from "../utils/logger.js";

export default {
  name: "clientReady",  // Updated from 'ready' for discord.js v15 compatibility
  once: true,
  execute(client) {
    logger.success(`🤖 Bot logged in as ${client.user.tag}`);
    logger.info(`📊 Serving ${client.guilds.cache.size} servers`);
    logger.info(`👥 Serving ${client.users.cache.size} users`);
    
    // Set bot status
    client.user.setPresence({
      activities: [{ name: "!help for commands" }],
      status: "online",
    });
  },
};