import { inspect } from "util";

export default {
  name: "eval",
  description: "Executa códigos JavaScript (Apenas Desenvolvedores)",

  slash: true,
  prefix: true,
  devOnly: true, // Bloqueado pelo Validator para usuários não listados no .env

  options: [
    {
      name: "code",
      type: "string",
      description: "Código a ser executado",
      required: true,
    },
  ],

  async execute(ctx) {
    const code = ctx.getArg("code") || ctx.args.join(" ");

    if (!code) {
      return ctx.reply({ content: "Você precisa fornecer o código a ser executado.", flags: ["Ephemeral"] });
    }

    try {
      // Avalia o código dinamicamente
      let evaled = await eval(code);

      // Limpa a formatação de inspect
      if (typeof evaled !== "string") {
        evaled = inspect(evaled, { depth: 0 });
      }

      await ctx.reply({
        content: `**Entrada:**\n\`\`\`js\n${code}\n\`\`\`\n**Saída:**\n\`\`\`js\n${evaled.substring(0, 1900)}\n\`\`\``,
        flags: ["Ephemeral"] // opcional
      });
    } catch (error) {
      await ctx.reply({
        content: `**Entrada:**\n\`\`\`js\n${code}\n\`\`\`\n**Erro:**\n\`\`\`js\n${error.message}\n\`\`\``,
        flags: ["Ephemeral"]
      });
    }
  },
};
