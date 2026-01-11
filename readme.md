# Discord Bot with MongoDB & Gemini AI

A feature-rich Discord bot with URL shortening and AI chat capabilities powered by Google's Gemini AI.

## Features

- 🔗 **URL Shortener** - Create and manage short URLs
- 🤖 **AI Chat** - Powered by Google Gemini AI
- 💾 **MongoDB Integration** - Persistent data storage
- 📊 **User Analytics** - Track usage statistics
- 🎨 **Clean Architecture** - Well-organized, modular code structure

## Prerequisites

- Node.js v18 or higher
- MongoDB (local or Atlas)
- Discord Bot Token
- Google Gemini API Key

## Installation

1. **Clone the repository**
```bash
git clone <your-repo-url>
cd discord-bot
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up environment variables**
```bash
cp .env.example .env
```

Edit `.env` and add your credentials:
```env
DISCORD_TOKEN=your_discord_bot_token
MONGODB_URI=your_mongodb_connection_string
GEMINI_API_KEY=your_gemini_api_key
PREFIX=!
```

4. **Get your API keys**

**Discord Bot Token:**
- Go to [Discord Developer Portal](https://discord.com/developers/applications)
- Create a new application
- Go to "Bot" section and create a bot
- Copy the token

**Gemini API Key:**
- Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
- Create a new API key

**MongoDB:**
- Local: Install MongoDB Community Edition
- Cloud: Create free cluster at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)

5. **Run the bot**
```bash
npm start
```

For development with auto-restart:
```bash
npm run dev
```

## Commands

### URL Shortener
- `!create <url>` - Create a short URL
- `!get <shortId>` - Get original URL from short ID
- `!myurls` - List your created URLs

### AI Commands
- `!ask <question>` - Ask AI anything (single question)
- `!chat <message>` - Chat with AI (remembers context)
- `!reset` - Reset your AI chat history

### Utility
- `!help` - Show all commands
- `!ping` - Check bot latency

## Project Structure

```
discord-bot/
├── src/
│   ├── index.js              # Entry point
│   ├── bot.js                # Discord client setup
│   ├── commands/             # Command handlers
│   ├── events/               # Event handlers
│   ├── models/               # MongoDB schemas
│   ├── services/             # External services (Gemini, DB)
│   └── utils/                # Helper functions
├── .env                      # Environment variables
└── package.json
```

## Contributing

Pull requests are welcome! For major changes, please open an issue first.

## License

MIT