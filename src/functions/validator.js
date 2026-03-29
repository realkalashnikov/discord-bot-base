const cooldowns = new Map();

/**
 * Validador e Middleware de Comandos
 * @param {import("#functions/context").CommandContext} ctx 
 * @param {Object} command 
 * @param {import("discord.js").Client} client 
 * @returns {Promise<boolean>} Retorna true se passou, false se falhou.
 */
export async function validateCommand(ctx, command, client) {
  // 1. Developer Only
  if (command.devOnly) {
    const devs = (process.env.DEVELOPERS || "").split(",").map((id) => id.trim());
    if (!devs.includes(ctx.user.id)) {
      await ctx.reply({ 
        content: "🚫 Você não tem permissão de desenvolvedor para usar este comando.",
        flags: ["Ephemeral"] 
      });
      return false;
    }
  }

  // Se não estiver em uma Guilda, algumas validações não se aplicam
  if (ctx.guildId) {
    // 2. User Permissions
    if (command.userPermissions && command.userPermissions.length > 0) {
      const userPerms = /** @type {any} */ (ctx.member.permissions);
      if (userPerms && typeof userPerms.has === "function" && !userPerms.has(command.userPermissions)) {
        await ctx.reply({
          content: "🚫 Você não tem as permissões necessárias para usar este comando.",
          flags: ["Ephemeral"]
        });
        return false;
      }
    }

    // 3. Bot Permissions
    if (command.botPermissions && command.botPermissions.length > 0) {
      // Usando await para garantir que o me está no cache caso não esteja no mem.
      const botMember = ctx.guild.members.me || await ctx.guild.members.fetch(client.user.id).catch(() => null);
      if (botMember && !botMember.permissions.has(command.botPermissions)) {
        await ctx.reply({
          content: "⚠️ Eu não tenho as permissões necessárias para executar isso no servidor.",
          flags: ["Ephemeral"]
        });
        return false;
      }
    }
  }

  // 4. Cooldowns
  if (command.cooldown && typeof command.cooldown === "number") {
    const cooldownAmount = command.cooldown * 1000;
    const key = `${command.name}_${ctx.user.id}`;

    if (cooldowns.has(key)) {
      const expirationTime = cooldowns.get(key) + cooldownAmount;
      if (Date.now() < expirationTime) {
        const timeLeft = ((expirationTime - Date.now()) / 1000).toFixed(1);
        await ctx.reply({
          content: `⏳ Aguarde mais \`${timeLeft}\` segundos para usar este comando novamente.`,
          flags: ["Ephemeral"]
        });
        return false;
      }
    }

    cooldowns.set(key, Date.now());
    setTimeout(() => cooldowns.delete(key), cooldownAmount);
  }

  return true;
}
