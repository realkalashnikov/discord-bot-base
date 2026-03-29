import "dotenv/config";
import { ShardingManager } from "discord.js";
import { join } from "path";

const startFile = join(process.cwd(), "src", "index.js");

const manager = new ShardingManager(startFile, {
  token: process.env.DISCORD_TOKEN,
  totalShards: "auto",
  respawn: true,
});

manager.on("shardCreate", (shard) => {
  console.log(`[Sharding] Shard ${shard.id} iniciado.`);
});

manager.spawn().catch((err) => {
  console.error("[Sharding] Erro ao carregar shards:", err);
});
