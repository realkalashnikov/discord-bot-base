import { Events } from "discord.js";

export default {
  name: Events.GuildCreate,
  once: false,
  async execute(guild, client) {
    console.log(`[GUILD_JOIN] Fui adicionado ao servidor: ${guild.name} (ID: ${guild.id}) - ${guild.memberCount} membros.`);
  },
};
