import { Events } from "discord.js";

export default {
  name: Events.GuildDelete,
  once: false,
  async execute(guild, client) {
    console.log(`[GUILD_LEAVE] Fui removido do servidor: ${guild.name} (ID: ${guild.id}).`);
  },
};
