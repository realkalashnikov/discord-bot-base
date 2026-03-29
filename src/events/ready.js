import { Events } from "discord.js";

export default {
  name: Events.ClientReady,
  once: true,
  async execute(client) {
    console.log(`🤖 Bot logado como ${client.user.tag}`);
    console.log(`📡 Servindo ${client.guilds.cache.size} servidor(es).`);
  },
};
