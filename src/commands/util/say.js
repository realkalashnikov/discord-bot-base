// Exemplo de comando com options, autocomplete e suporte a prefix.
// Demonstra:
//  - options declarativas (sem SlashCommandBuilder manual)
//  - ctx.getArg("nome") funciona igual pra slash e prefix
//  - autocomplete integrado no mesmo arquivo

const LANGUAGES = ["JavaScript", "TypeScript", "Python", "Rust", "Go", "Elixir"];

export default {
  name: "say",
  description: "Repete uma mensagem no canal.",

  slash: true,
  prefix: true,

  // Opções declaradas como objetos simples.
  // O loader converte isso em SlashCommandBuilder automaticamente.
  // No prefix, os args são mapeados posicionalmente pelo nome.
  options: [
    {
      name: "texto",
      type: "string",
      description: "O que o bot deve dizer.",
      required: true,
    },
    {
      name: "linguagem",
      type: "string",
      description: "Linguagem favorita (com autocomplete).",
      required: false,
      autocomplete: true,
    },
  ],

  // Executado quando o Discord pede sugestões do autocomplete.
  // Recebe a interação bruta (não tem ctx, pois precisa de .respond())
  async autocomplete(interaction) {
    const focused = interaction.options.getFocused().toLowerCase();
    const choices = LANGUAGES
      .filter((l) => l.toLowerCase().startsWith(focused))
      .map((l) => ({ name: l, value: l }));

    await interaction.respond(choices.slice(0, 25));
  },

  async execute(ctx) {
    // ctx.getArg("texto") funciona tanto pra slash quanto pra prefix
    const texto = ctx.getArg("texto");
    const linguagem = ctx.getArg("linguagem");

    if (!texto) {
      return ctx.reply({ content: "❌ Você precisa informar um texto!", flags: ["Ephemeral"] });
    }

    const resposta = linguagem ? `[${linguagem}] ${texto}` : texto;
    await ctx.reply({ content: resposta });
  },
};
