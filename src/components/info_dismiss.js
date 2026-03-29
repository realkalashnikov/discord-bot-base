/**
 * Componente de exemplo demonstrando:
 *   - customId com params estilo rota: "info_dismiss/:messageId"
 *   - types para múltiplos tipos de interação
 *   - params desestruturados no terceiro argumento
 */
export default {
  customId: "info_dismiss/:messageId",

  // Tipos de interação que este arquivo trata
  types: ["button", "modal"],

  async execute(interaction, client, { messageId }) {
    if (interaction.isButton()) {
      await interaction.message.delete().catch(() => {});
      return;
    }

    if (interaction.isModalSubmit()) {
      await interaction.reply({
        content: `Modal recebido para a mensagem ${messageId}!`,
        flags: ["Ephemeral"]
      });
      return;
    }
  },
};
