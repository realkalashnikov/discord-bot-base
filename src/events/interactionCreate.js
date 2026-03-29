import { Events } from "discord.js";
import { resolveComponent } from "#functions/loaders.js";
import { getUserLocale } from "#database/models/UserSettings.js";
import { globalCommandMiddleware, globalComponentMiddleware } from "../middlewares/global.js";
import { createSlashContext } from "#functions/context.js";

/**
 * Evento Principal de Interações (Slash Commands, Botões, Menus e Modais)
 * Este arquivo funciona como um "Roteador" gigante do Discord, direcionando
 * a requisição do usuário para o arquivo correto no seu projeto.
 */
export default {
  name: Events.InteractionCreate,
  once: false,
  async execute(interaction, client) {
    // ── Slash Commands ──
    if (interaction.isChatInputCommand()) {
      const command = client.commands.get(interaction.commandName);
      if (!command) return;

      try {
        const ctx = createSlashContext({ interaction, command, client });
        
        // Puxa o idioma setado pelo usuário, mas fallback pro cliente nativo do discord (interaction.locale)
        ctx.locale = await getUserLocale(interaction.user.id) || interaction.locale;
        
        // 1. Validador Interno (Permissões, Cooldowns e DevOnly)
        const { validateCommand } = await import("#functions/validator.js");
        const isValid = await validateCommand(ctx, command, client);
        if (!isValid) return;

        // 2. Logger Automático no Console
        const guildName = interaction.guild ? interaction.guild.name : "DM";
        console.log(`[CMD_SLASH] ${interaction.user.tag} usou /${interaction.commandName} em ${guildName}`);

        // 3. Middlewares Globais (Regras que afetam todos os comandos do bot)
        const isGlobalAllowed = await globalCommandMiddleware(ctx, command, client);
        if (!isGlobalAllowed) return;

        // 4. Middlewares Locais (Regras específicas escritas no próprio arquivo do comando)
        if (typeof command.middleware === "function") {
          const mResult = await command.middleware(ctx);
          if (mResult === false) return; // Cancela execução se middleware retornar false
        }

        // 4. Execution
        await command.execute(ctx);
      } catch (error) {
        console.error(`❌ Erro no comando /${interaction.commandName}:`, error);
        const reply = { content: "❌ Ocorreu um erro interno ao executar este comando.", flags: ["Ephemeral"] };
        if (interaction.replied || interaction.deferred) {
          await interaction.followUp(reply).catch(() => {});
        } else {
          await interaction.reply(reply).catch(() => {});
        }
      }
      return;
    }

    // ── Context Menu Commands (User / Message) ──
    if (interaction.isUserContextMenuCommand() || interaction.isMessageContextMenuCommand()) {
      const command = client.commands.get(interaction.commandName);
      if (!command) return;

      try {
        if (typeof command.middleware === "function") {
          const mResult = await command.middleware(interaction, client);
          if (mResult === false) return;
        }

        await command.execute(interaction, client);
      } catch (error) {
        console.error(`❌ Erro no context menu "${interaction.commandName}":`, error);
      }
      return;
    }

    // ── Autocomplete ──
    if (interaction.isAutocomplete()) {
      const command = client.commands.get(interaction.commandName);
      if (command?.autocomplete) {
        try {
          await command.autocomplete(interaction, client);
        } catch (error) {
          console.error(`❌ Erro no autocomplete de /${interaction.commandName}:`, error);
        }
      }
      return;
    }

    // ── Componentes (Buttons, Select Menus, Modals) ──
    if (interaction.isButton() || interaction.isAnySelectMenu() || interaction.isModalSubmit()) {
      const result = resolveComponent(client, interaction);
      if (!result) return;

      const { component, params } = result;

      try {
        // 1. Middleware Global de Componentes (Proteções em massa)
        const isGlobalComponentAllowed = await globalComponentMiddleware(interaction, component, client, params);
        if (!isGlobalComponentAllowed) return;

        // 2. Middleware Local de Componente (Regra contida dentro do botão/menu)
        if (typeof component.middleware === "function") {
          const mResult = await component.middleware(interaction, client, params);
          if (mResult === false) return;
        }

        // 3. Ação Principal
        await component.execute(interaction, client, params);
      } catch (error) {
        console.error(`❌ Erro no componente "${interaction.customId}":`, error);
      }
      return;
    }
  },
};
