import "dotenv/config";
import { Client, GatewayIntentBits, REST, Routes } from "discord.js";
import { connectDatabase } from "#database/index.js";
import { setupI18n } from "#i18n/index.js";
import { startServer } from "#server/index.js";
import { loadEvents, loadCommands, loadComponents } from "#functions/loaders.js";
import { setupAntiCrash } from "#functions/antiCrash.js";

// Inicializa a proteção contra crash global
setupAntiCrash();

// ── Intents ──
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

// ── Bootstrap ──
async function bootstrap() {
  console.log("─── Discord Bot Base ───\n");

  // 1. Banco de Dados
  await connectDatabase();

  // 2. Internacionalização
  await setupI18n();

  // 3. Carregar Handlers
  await loadCommands(client);
  await loadComponents(client);
  await loadEvents(client);

  // 4. Registrar Slash Commands na API do Discord
  const customClient = /** @type {any} */ (client);
  if (process.env.DISCORD_TOKEN && customClient.slashData?.length > 0) {
    const rest = new REST({ version: "10" }).setToken(process.env.DISCORD_TOKEN);

    try {
      console.log(`🔄 Registrando ${customClient.slashData.length} slash command(s)...`);

      // Usa o applicationId do token
      const data = /** @type {any} */ (await rest.put(
        Routes.applicationCommands(
          Buffer.from(process.env.DISCORD_TOKEN.split(".")[0], "base64").toString()
        ),
        { body: customClient.slashData },
      ));

      console.log(`✅ ${data.length} slash command(s) registrados globalmente.`);
    } catch (error) {
      console.error("❌ Erro ao registrar slash commands:", error);
    }
  }

  // 5. Login
  if (process.env.DISCORD_TOKEN) {
    await client.login(process.env.DISCORD_TOKEN);
  } else {
    console.warn("⚠️ DISCORD_TOKEN não definido. Bot não será iniciado.");
  }

  // 6. Servidor Web (Fastify)
  await startServer();
}

bootstrap().catch((err) => {
  console.error("❌ Erro fatal no bootstrap:", err);
  process.exit(1);
});
