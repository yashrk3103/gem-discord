const PREFIX = process.env.PREFIX || "!";

export default {
  name: "help",
  description: "Shows all available commands",
  async execute(message, args) {
    const helpEmbed = {
      color: 0x0099ff,
      title: "🤖 AI Assistant Bot - Help",
      description: `**I'm an AI assistant powered by Google Gemini!**\n\n✨ Just chat with me naturally - I'll respond to everything!\n\nFor special features, use commands with prefix: \`${PREFIX}\``,
      fields: [
        {
          name: "💬 AI Chat (No Prefix Needed!)",
          value: 
            `Just type your message and I'll respond!
Examples:
• "Explain quantum computing"
• "Write a Python function to sort a list"
• "What's the weather like?" (I'll try my best!)
• "Help me debug this code..."`,
          inline: false,
        },
        {
          name: "🔗 URL Shortener Commands",
          value: 
            `\`${PREFIX}create <url>\` - Create a short URL
\`${PREFIX}get <shortId>\` - Get original URL info
\`${PREFIX}myurls\` - List your created URLs`,
          inline: false,
        },
        {
          name: "⚙️ Utility Commands",
          value: 
            `\`${PREFIX}help\` - Show this message
\`${PREFIX}ping\` - Check bot latency
\`${PREFIX}reset\` - Reset your AI conversation history
\`${PREFIX}stats\` - View your usage statistics`,
          inline: false,
        },
        {
          name: "💡 Pro Tips",
          value:
            `• I remember our conversation! Ask follow-up questions
• I can write and explain code in any language
• I format code with syntax highlighting
• I work great in group chats with multiple people
• Use \`${PREFIX}reset\` if you want to start fresh`,
          inline: false,
        },
      ],
      footer: {
        text: "Made with ❤️ using Discord.js, MongoDB & Gemini AI",
      },
      timestamp: new Date(),
    };

    await message.reply({ embeds: [helpEmbed] });
  },
};