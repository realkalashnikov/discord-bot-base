// Exemplo de Context Menu Command (clique direito em usuário).
// Não tem `slash: true` nem prefix — usa `type: "user"` ou `type: "message"`.
// O loader registra como ContextMenuCommandBuilder automaticamente.
// execute() recebe a interação bruta do Discord (sem ctx, pois não é chat input).

export default {
  name: "Ver Perfil",
  type: "user", // Alternativa: "message"

  async execute(interaction, client) {
    const target = interaction.targetUser;

    await interaction.reply({
      content: `👤 Usuário selecionado: **${target.tag}** (${target.id})`,
      flags: ["Ephemeral"]
    });
  },
};
