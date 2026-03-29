import { getPrefix } from "#database/models/GuildSettings.js";
import { helpCategoryMenu, helpMainMenu } from "#menus/help.js";

/**
 * Componente unificado do help.
 * customId: help/:category/:page
 *
 * - Select menu: category vem de interaction.values[0], o param é ignorado
 * - Botão de página: category e page vêm dos params
 * - Botão home: category = "home" → volta ao menu principal
 */
export default {
  customId: "help/:category/:page",
  types: ["button", "selectMenu"],

  async execute(interaction, client, { category, page }) {
    const prefix = await getPrefix(interaction.guildId);

    // Select menu → categoria vem do valor selecionado
    if (interaction.isAnySelectMenu()) {
      category = interaction.values[0];
      page = 0;
    }

    // "home" → volta ao menu principal
    if (category === "home") {
      return interaction.update(helpMainMenu(client, prefix));
    }

    // Página da categoria
    const payload = helpCategoryMenu(client, category, parseInt(page), prefix);
    await interaction.update(payload);
  },
};
