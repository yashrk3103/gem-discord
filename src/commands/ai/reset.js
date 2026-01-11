import { geminiService } from "../../services/gemini.js";
import { logger } from "../../utils/logger.js";

export default {
  name: "reset",
  description: "Reset your AI conversation history",
  async execute(message, args) {
    try {
      geminiService.clearHistory(message.author.id);
      
      await message.reply({
        content: "✅ Your AI conversation history has been reset! 🧹\n\nI'll start fresh with our next chat. Feel free to ask me anything!",
      });

      logger.info(`Chat history reset by ${message.author.username}`);
    } catch (error) {
      logger.error("Error resetting chat history:", error);
      message.reply({
        content: "❌ An error occurred while resetting your chat history.",
      });
    }
  },
};