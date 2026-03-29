import { Events } from "discord.js";
import { createPrefixContext } from "#functions/context.js";
import { globalCommandMiddleware } from "../middlewares/global.js";
import { getPrefix } from "#database/models/GuildSettings.js";
import { getUserLocale } from "#database/models/UserSettings.js";

/**
 * Evento disparado sempre que uma mensagem é enviada no Discord.
 * Responsável por gerenciar os Comandos de Prefixo (!comando).
 */
export default {
  name: Events.MessageCreate,
  once: false,
  async execute(message, client) {
    if (message.author.bot) return;

    // ── Resposta à menção do bot ──
    const mentionRegex = new RegExp(`^<@!?${client.user.id}>\\s*$`);
    if (mentionRegex.test(message.content)) {
      const prefix = await getPrefix(message.guild?.id);
      return message.reply(
        `👋 Olá! Meu prefixo neste servidor é \`${prefix}\`\n` +
        `Use \`${prefix}help\` ou \`/help\` para ver os comandos disponíveis.`,
      );
    }

    // ── Prefix dinâmico por servidor ──
    const prefix = await getPrefix(message.guild?.id);

    if (!message.content.startsWith(prefix)) return;

    const args = message.content.slice(prefix.length).trim().split(/\s+/);
    const commandName = args.shift().toLowerCase();

    const command = client.commands.get(commandName);

    // Se o comando não existir ou não tiver suporte a prefixo, ignora
    if (!command || !command.prefix) return;

    try {
      const ctx = createPrefixContext({ message, command, args, client });
      ctx.prefix = prefix; // Disponibiliza o prefix pro comando
      ctx.locale = await getUserLocale(message.author.id) || "en"; // Injeta a lingua pessoal do usuário (com fallback)
      
      // 1. Validator
      const { validateCommand } = await import("#functions/validator.js");
      const isValid = await validateCommand(ctx, command, client);
      if (!isValid) return;

      // 2. Logger
      const guildName = message.guild ? message.guild.name : "DM";
      console.log(`[CMD_PREFIX] ${message.author.tag} used ${prefix}${commandName} in ${guildName}`);

      // 3. Global Middleware
      const isGlobalAllowed = await globalCommandMiddleware(ctx, command, client);
      if (!isGlobalAllowed) return;

      // 4. Command Custom Middleware
      if (typeof command.middleware === "function") {
        const mResult = await command.middleware(ctx);
        if (mResult === false) return;
      }

      // 5. Execution
      await command.execute(ctx);
    } catch (error) {
      console.error(`❌ Erro no comando ${prefix}${commandName}:`, error);
      message.reply("❌ Ocorreu um erro interno ao executar este comando.").catch(() => {});
    }
  },
};
