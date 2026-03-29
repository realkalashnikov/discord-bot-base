import { EmbedBuilder, ButtonBuilder, ActionRowBuilder, ButtonStyle } from "discord.js";

/**
 * Menu reutilizável de informações usando builders com dados em objetos.
 *
 * @param {Object} options
 * @param {string} options.title   - Título do embed
 * @param {string} options.description - Descrição do embed
 * @param {boolean} [options.ephemeral=false] - Se a mensagem deve ser visível só pro usuário
 * @returns {Object} Payload do Discord
 */
export function infoMenu({ title, description, ephemeral = false } = {}) {
  const embed = new EmbedBuilder({
    title: title || "Informação",
    description: description || "Sem descrição.",
    color: 0x5865f2,
    timestamp: new Date().toISOString(),
  });

  const button = new ButtonBuilder({
    custom_id: "info_dismiss",
    label: "Fechar",
    style: ButtonStyle.Secondary,
  });

  const row = new ActionRowBuilder().addComponents(button);

  return {
    embeds: [embed],
    components: [row],
    ...(ephemeral && { flags: ["Ephemeral"] }),
  };
}
