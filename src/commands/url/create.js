import { Url } from "../../models/url.js";
import { User } from "../../models/user.js";
import { generateShortId, isValidUrl } from "../../utils/helpers.js";
import { logger } from "../../utils/logger.js";
import { BASE_URL } from "../../config/constants.js";

export default {
  name: "create",
  description: "Create a short URL",
  async execute(message, args) {
    const url = args.join(" ");

    if (!url) {
      return message.reply({
        content: "❌ Please provide a URL!\nUsage: `!create https://example.com`",
      });
    }

    if (!isValidUrl(url)) {
      return message.reply({
        content: "❌ Invalid URL! Please provide a valid URL starting with http:// or https://",
      });
    }

    try {
      // Generate unique short ID
      let shortId = generateShortId();
      let existing = await Url.findOne({ shortId });

      while (existing) {
        shortId = generateShortId();
        existing = await Url.findOne({ shortId });
      }

      // Save to database
      const newUrl = new Url({
        shortId,
        originalUrl: url,
        createdBy: message.author.id,
      });

      await newUrl.save();

      // Update user stats
      await User.findOneAndUpdate(
        { userId: message.author.id },
        { $inc: { urlsCreated: 1 } }
      );

      const shortUrl = `${BASE_URL}/${shortId}`;
      
      const embed = {
        color: 0x00ff00,
        title: "✅ Short URL Created!",
        fields: [
          { name: "Short ID", value: `\`${shortId}\``, inline: true },
          { name: "Short URL", value: shortUrl, inline: false },
          { name: "Original URL", value: url, inline: false },
        ],
        footer: { text: `Click the short URL to redirect!` },
        timestamp: new Date(),
      };

      await message.reply({ embeds: [embed] });
      logger.info(`URL created: ${shortId} by ${message.author.username}`);
    } catch (error) {
      logger.error("Error creating URL:", error);
      message.reply({
        content: "❌ An error occurred while creating the short URL.",
      });
    }
  },
};