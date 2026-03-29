import { setUserLocale } from "#database/models/UserSettings.js";

export default {
  name: "setlanguage",
  description: "Altera o idioma de respostas do bot para você.",

  slash: true,
  prefix: true,

  options: [
    {
      name: "language",
      type: "string",
      description: "O código do idioma (ex: pt-BR, en-US).",
      required: true,
      choices: [
        { name: "Português (Brasil)", value: "pt-BR" },
        { name: "English (US)", value: "en-US" },
      ]
    },
  ],

  async execute(ctx) {
    const newLocale = ctx.getArg("language") || ctx.args[0];

    if (!newLocale) {
      return ctx.reply({ content: "❌ Informe o código do idioma (ex: pt-BR ou en-US).", flags: ["Ephemeral"] });
    }

    // Salva no banco e atualiza o cache local de memória para o Usuário
    await setUserLocale(ctx.user.id, newLocale);

    await ctx.reply({
      content: `✅ Seu idioma foi alterado com sucesso para \`${newLocale}\`. O bot responderá nesta língua em todos os servidores!`,
      flags: ["Ephemeral"]
    });
  },
};
