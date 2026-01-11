export default {
  name: "ping",
  description: "Check bot latency",
  async execute(message, args) {
    const sent = await message.reply({ content: "🏓 Pinging..." });
    const latency = sent.createdTimestamp - message.createdTimestamp;
    const apiLatency = Math.round(message.client.ws.ping);

    await sent.edit({
      content: `🏓 Pong!\n📊 Latency: ${latency}ms\n💓 API Latency: ${apiLatency}ms`,
    });
  },
};