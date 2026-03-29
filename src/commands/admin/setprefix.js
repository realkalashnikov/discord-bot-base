import { PermissionFlagsBits } from "discord.js";
import { setPrefix } from "#database/models/GuildSettings.js";

export default {
  name: "setprefix",
  description: "Altera o prefixo do bot neste servidor.",

  slash: true,
  prefix: true,
  userPermissions: [PermissionFlagsBits.Administrator],

  options: [
    {
      name: "prefix",
      type: "string",
      description: "O novo prefixo do bot.",
      required: true,
      maxLength: 5,
    },
  ],

  async execute(ctx) {
    // Apenas em servidores
    if (!ctx.guild) {
      return ctx.reply({ content: "❌ Este comando só pode ser usado em servidores.", flags: ["Ephemeral"] });
    }

    const newPrefix = ctx.getArg("prefix") || ctx.args[0];

    if (!newPrefix) {
      return ctx.reply({ content: "❌ Informe o novo prefixo.", flags: ["Ephemeral"] });
    }

    if (newPrefix.length > 5) {
      return ctx.reply({ content: "❌ O prefixo pode ter no máximo 5 caracteres.", flags: ["Ephemeral"] });
    }

    await setPrefix(ctx.guildId, newPrefix);

    await ctx.reply({
      content: `✅ Prefixo alterado para \`${newPrefix}\``,
    });
  },
};
