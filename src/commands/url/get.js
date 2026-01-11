import { Url } from "../../models/url.js";
import { formatDate } from "../../utils/helpers.js";
import { logger } from "../../utils/logger.js";

export default {
  name: "get",
  description: "Get original URL from short ID",
  async execute(message, args) {
    const shortId = args[0];

    if (!shortId) {
      return message.reply({
        content: "❌ Please provide a short ID!\nUsage: `!get abc123`",
      });
    }

    try {
      const urlDoc = await Url.findOne({ shortId });

      if (!urlDoc) {
        return message.reply({
          content: `❌ No URL found with short ID: \`${shortId}\``,
        });
      }

      // Increment click count
      urlDoc.clicks += 1;
      urlDoc.lastAccessed = new Date();
      await urlDoc.save();

      const embed = {
        color: 0x0099ff,
        title: "🔗 URL Retrieved",
        fields: [
          { name: "Short ID", value: `\`${shortId}\``, inline: true },
          { name: "Clicks", value: `${urlDoc.clicks}`, inline: true },
          { name: "Original URL", value: urlDoc.originalUrl, inline: false },
          { name: "Created", value: formatDate(urlDoc.createdAt), inline: true },
          {
            name: "Last Accessed",
            value: formatDate(urlDoc.lastAccessed),
            inline: true,
          },
        ],
        timestamp: new Date(),
      };

      await message.reply({ embeds: [embed] });
      logger.info(`URL accessed: ${shortId} (${urlDoc.clicks} clicks)`);
    } catch (error) {
      logger.error("Error retrieving URL:", error);
      message.reply({
        content: "❌ An error occurred while retrieving the URL.",
      });
    }
  },
};