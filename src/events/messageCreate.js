import { User } from "../models/user.js";
import { geminiService } from "../services/gemini.js";
import { logger } from "../utils/logger.js";

const PREFIX = process.env.PREFIX || "!";

export default {
  name: "messageCreate",
  async execute(message) {
    // Ignore bot messages
    if (message.author.bot) return;

    // Update user activity in database
    try {
      await User.findOneAndUpdate(
        { userId: message.author.id },
        {
          userId: message.author.id,
          username: message.author.username,
          lastSeen: new Date(),
        },
        { upsert: true, new: true }
      );
    } catch (error) {
      logger.error("Failed to update user:", error);
    }

    // Check if message starts with prefix (for commands)
    if (message.content.startsWith(PREFIX)) {
      const args = message.content.slice(PREFIX.length).trim().split(/ +/);
      const commandName = args.shift().toLowerCase();

      const command = message.client.commands.get(commandName);

      if (!command) {
        return message.reply({
          content: `❌ Unknown command! Type \`${PREFIX}help\` to see available commands.`,
        });
      }

      try {
        logger.info(`Command executed: ${commandName} by ${message.author.username}`);
        await command.execute(message, args);
        return; // Exit after command execution
      } catch (error) {
        logger.error(`Error executing command ${commandName}:`, error);
        return message.reply({
          content: "❌ There was an error executing that command!",
        });
      }
    }

    // AI Mode - Respond to all non-command messages
    try {
      // Show typing indicator
      await message.channel.sendTyping();

      const response = await geminiService.chat(
        message.author.id,
        message.author.username,
        message.content
      );

      // Update AI message count
      await User.findOneAndUpdate(
        { userId: message.author.id },
        { $inc: { aiMessagesCount: 1 } }
      );

      // Split long messages (Discord has 2000 char limit)
      const chunks = splitMessage(response, 1900);

      // Send first chunk as reply
      await message.reply(chunks[0]);

      // Send remaining chunks
      for (let i = 1; i < chunks.length; i++) {
        await message.channel.send(chunks[i]);
      }

      logger.info(
        `AI response sent to ${message.author.username} in ${message.guild?.name || "DM"}`
      );
    } catch (error) {
      logger.error("AI response error:", error);
      
      // Don't send error message for every failed response to avoid spam
      // Only log it
    }
  },
};

// Helper function to split long messages
function splitMessage(text, maxLength = 1900) {
  if (text.length <= maxLength) return [text];

  const chunks = [];
  let currentChunk = "";

  // Split by lines to avoid breaking in middle of sentences
  const lines = text.split("\n");

  for (const line of lines) {
    if ((currentChunk + line + "\n").length > maxLength) {
      if (currentChunk) {
        chunks.push(currentChunk.trim());
        currentChunk = "";
      }

      // If single line is too long, force split
      if (line.length > maxLength) {
        const words = line.split(" ");
        for (const word of words) {
          if ((currentChunk + word + " ").length > maxLength) {
            chunks.push(currentChunk.trim());
            currentChunk = word + " ";
          } else {
            currentChunk += word + " ";
          }
        }
      } else {
        currentChunk = line + "\n";
      }
    } else {
      currentChunk += line + "\n";
    }
  }

  if (currentChunk) {
    chunks.push(currentChunk.trim());
  }

  return chunks;
}