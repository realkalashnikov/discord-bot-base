import { getPrefix } from "#database/models/GuildSettings.js";
import { helpMainMenu } from "#menus/help.js";

export default {
  name: "help",
  description: "Mostra a lista de comandos disponíveis.",

  slash: true,
  prefix: true,

  async execute(ctx) {
    const prefix = await getPrefix(ctx.guildId);
    const payload = helpMainMenu(ctx.client, prefix);
    await ctx.reply(payload);
  },
};
