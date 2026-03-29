import { v2TestMenu } from "#menus/v2.js";

export default {
  name: "v2test",
  description: "Testa os novos Discord Components V2.",

  slash: true,
  prefix: false,

  async execute(ctx) {
    // Busca tradução se quiser demonstrar i18n também
    const title = ctx.t("commands:v2test.title", { defaultValue: "🚀 V2 Components" });

    const payload = v2TestMenu();
    // Podemos sobrescrever o título com a tradução se quisermos dentro do factory,
    // mas aqui vou apenas enviar o payload padrão do factory.
    await ctx.reply(payload);
  },
};
