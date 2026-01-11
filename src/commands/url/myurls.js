import { Url } from "../../models/url.js";
import { truncate } from "../../utils/helpers.js";
import { logger } from "../../utils/logger.js";

export default {
  name: "myurls",
  description: "List your created URLs",
  async execute(message, args) {
    try {
      const userUrls = await Url.find({ createdBy: message.author.id })
        .sort({ createdAt: -1 })
        .limit(10);

      if (userUrls.length === 0) {
        return message.reply({
          content: "📭 You haven't created any short URLs yet!",
        });
      }

      const fields = userUrls.map((url, i) => ({
        name: `${i + 1}. ${url.shortId}`,
        value: `${truncate(url.originalUrl, 60)}\n📊 ${url.clicks} clicks`,
        inline: false,
      }));

      const embed = {
        color: 0x9b59b6,
        title: "📋 Your Short URLs",
        description: `Showing ${userUrls.length} most recent URLs`,
        fields,
        footer: {
          text: `Use !get <shortId> to view details`,
        },
        timestamp: new Date(),
      };

      await message.reply({ embeds: [embed] });
    } catch (error) {
      logger.error("Error fetching user URLs:", error);
      message.reply({
        content: "❌ An error occurred while fetching your URLs.",
      });
    }
  },
};