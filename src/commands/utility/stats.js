import { User } from "../../models/user.js";
import { Url } from "../../models/url.js";
import { formatDate } from "../../utils/helpers.js";
import { logger } from "../../utils/logger.js";

export default {
  name: "stats",
  description: "View your usage statistics",
  async execute(message, args) {
    try {
      const user = await User.findOne({ userId: message.author.id });
      const urlCount = await Url.countDocuments({ createdBy: message.author.id });
      const totalClicks = await Url.aggregate([
        { $match: { createdBy: message.author.id } },
        { $group: { _id: null, total: { $sum: "$clicks" } } },
      ]);

      const clicks = totalClicks.length > 0 ? totalClicks[0].total : 0;

      const embed = {
        color: 0x9b59b6,
        title: `📊 Stats for ${message.author.username}`,
        thumbnail: {
          url: message.author.displayAvatarURL(),
        },
        fields: [
          {
            name: "🤖 AI Interactions",
            value: `${user?.aiMessagesCount || 0} messages`,
            inline: true,
          },
          {
            name: "🔗 URLs Created",
            value: `${urlCount} short links`,
            inline: true,
          },
          {
            name: "📊 Total Clicks",
            value: `${clicks} clicks`,
            inline: true,
          },
          {
            name: "📅 Member Since",
            value: user ? formatDate(user.createdAt) : "Recently",
            inline: true,
          },
          {
            name: "👁️ Last Seen",
            value: user ? formatDate(user.lastSeen) : "Now",
            inline: true,
          },
        ],
        footer: {
          text: "Keep chatting to increase your stats!",
        },
        timestamp: new Date(),
      };

      await message.reply({ embeds: [embed] });
    } catch (error) {
      logger.error("Error fetching stats:", error);
      message.reply({
        content: "❌ An error occurred while fetching your stats.",
      });
    }
  },
};