export default {
  name: "ping",
  description: "Checa a latência do bot.",
  slash: true,
  prefix: true,
  cooldown: 5, // Exemplo: 5 segundos de espera

  async execute(ctx) {
    // Usando i18n real
    const message = ctx.t("commands:ping.response", {
      ws: ctx.client.ws.ping,
      defaultValue: "🏓 Pong! Latência: {{ws}}ms",
    });

    await ctx.reply(message);
  },
};
