import { GoogleGenerativeAI } from "@google/generative-ai";
import { logger } from "../utils/logger.js";

// Validate API key on startup
if (!process.env.GEMINI_API_KEY) {
  logger.error("❌ GEMINI_API_KEY is not set in .env file!");
  process.exit(1);
}

if (!process.env.GEMINI_API_KEY.startsWith('AIza')) {
  logger.warn("⚠️ GEMINI_API_KEY might be invalid. It should start with 'AIza'");
}

// Initialize with v1 API (not v1beta)
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export class GeminiService {
  constructor() {
    // Use the latest Gemini 2.5 Flash model (fastest and best for chat)
    this.model = genAI.getGenerativeModel({ 
      model: "gemini-2.5-flash",  // Works with v1 API
      generationConfig: {
        temperature: 0.9,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: 2048,
      },
    });
    this.conversationHistory = new Map(); // Store chat per user
    this.systemPrompt = `You are a helpful, friendly AI assistant named TornadoBot in a Discord server. 

Key traits:
- Be conversational and natural, like chatting with a friend
- For coding questions, provide clear explanations and working code examples
- Use markdown formatting for code: \`\`\`language\ncode\n\`\`\`
- Keep responses concise but informative (aim for 1-3 paragraphs unless asked for more)
- If asked about complex topics, break them down simply
- Be encouraging and supportive
- Use emojis occasionally to be friendly (but not excessively)
- If you don't know something, admit it honestly

Remember: You're in a Discord chat, so keep the vibe casual and helpful!`;
  }

  async chat(userId, username, message) {
    try {
      // Get or create chat session for user
      if (!this.conversationHistory.has(userId)) {
        const chat = this.model.startChat({
          history: [
            {
              role: "user",
              parts: [{ text: this.systemPrompt }],
            },
            {
              role: "model",
              parts: [{ text: "Got it! I'm ready to help as a friendly Discord AI assistant. I'll be conversational, helpful with coding, and keep things casual. What can I help you with?" }],
            },
          ],
          generationConfig: {
            maxOutputTokens: 2048,
          },
        });
        this.conversationHistory.set(userId, chat);
        logger.info(`Started new conversation for user: ${username}`);
      }

      const chat = this.conversationHistory.get(userId);
      
      // Add username context for more personalized responses
      const contextualMessage = `${username}: ${message}`;
      
      const result = await chat.sendMessage(contextualMessage);
      const response = await result.response;
      const text = response.text();
      
      logger.info(`AI response to ${username}: ${text.substring(0, 50)}...`);
      return text;
    } catch (error) {
      logger.error("Gemini chat error:", error);
      
      // Detailed error messages
      if (error.message?.includes("API_KEY_INVALID") || error.message?.includes("API key")) {
        return "⚠️ **API Key Error**: My Gemini API key is invalid or not set up correctly. Please contact the bot admin to fix this!\n\nAdmin: Check your `.env` file and get a valid key from https://makersuite.google.com/app/apikey";
      }
      
      if (error.message?.includes("quota") || error.message?.includes("429")) {
        return "⚠️ I've hit my rate limit for now. Please try again in a minute! 🙏";
      }
      
      if (error.message?.includes("SAFETY")) {
        return "⚠️ I can't respond to that due to safety filters. Could you rephrase your question?";
      }

      if (error.message?.includes("RECITATION")) {
        return "⚠️ I can't provide that response due to content policies. Try asking in a different way!";
      }
      
      // Generic fallback
      return `😅 Oops! I encountered an error: "${error.message}"\n\nCould you try rephrasing your question?`;
    }
  }

  // Quick one-off response without maintaining history
  async generateResponse(prompt) {
    try {
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      return response.text();
    } catch (error) {
      logger.error("Gemini API error:", error);
      throw new Error("Failed to generate AI response");
    }
  }

  clearHistory(userId) {
    this.conversationHistory.delete(userId);
    logger.info(`Cleared conversation history for user ID: ${userId}`);
  }

  clearAllHistory() {
    this.conversationHistory.clear();
    logger.info("Cleared all conversation histories");
  }

  getUserHistorySize() {
    return this.conversationHistory.size;
  }
}

export const geminiService = new GeminiService();