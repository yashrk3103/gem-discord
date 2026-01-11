import { Client, GatewayIntentBits, Collection } from "discord.js";
import { readdirSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import { logger } from "./utils/logger.js";

const __dirname = dirname(fileURLToPath(import.meta.url));

export const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

// Initialize commands collection
client.commands = new Collection();

// Load commands
const commandFolders = readdirSync(join(__dirname, "commands"));

for (const folder of commandFolders) {
  const commandFiles = readdirSync(join(__dirname, "commands", folder)).filter(
    (file) => file.endsWith(".js")
  );

  for (const file of commandFiles) {
    const command = await import(`./commands/${folder}/${file}`);
    if (command.default?.name) {
      client.commands.set(command.default.name, command.default);
      logger.info(`✅ Loaded command: ${command.default.name}`);
    }
  }
}

// Load events
const eventFiles = readdirSync(join(__dirname, "events")).filter((file) =>
  file.endsWith(".js")
);

for (const file of eventFiles) {
  const event = await import(`./events/${file}`);
  const eventName = file.split(".")[0];

  if (event.default?.once) {
    client.once(eventName, (...args) => event.default.execute(...args));
  } else {
    client.on(eventName, (...args) => event.default.execute(...args));
  }
  logger.info(`✅ Loaded event: ${eventName}`);
}