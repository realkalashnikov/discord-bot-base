import Fastify from "fastify";
import { readdirSync } from "fs";
import { join } from "path";
import { pathToFileURL } from "url";

export async function startServer() {
  const server = Fastify({ logger: false });

  // Carrega todas as rotas da pasta src/server/routes/
  const routesPath = join(process.cwd(), "src", "server", "routes");

  try {
    const routeFiles = readdirSync(routesPath).filter((file) => file.endsWith(".js"));

    for (const file of routeFiles) {
      const filePath = pathToFileURL(join(routesPath, file)).href;
      const { default: route } = await import(filePath);

      if (route.register) {
        await route.register(server);
      }
    }

    console.log(`✅ ${routeFiles.length} rotas carregadas.`);
  } catch (error) {
    console.warn("⚠️  Aviso: Pasta de rotas vazia ou não encontrada.");
  }

  const port = process.env.PORT || 3000;

  try {
    await server.listen({ port: parseInt(port), host: "0.0.0.0" });
    console.log(`🚀 Servidor Web iniciado na porta ${port}`);
  } catch (err) {
    console.error("❌ Erro ao iniciar servidor Web:", err);
  }

  return server;
}
