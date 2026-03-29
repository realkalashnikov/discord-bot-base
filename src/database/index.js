import mongoose from "mongoose";
import dns from "node:dns/promises"
await dns.setServers(["1.1.1.1", "1.0.0.1"])

export async function connectDatabase() {
  const uri = process.env.MONGO_URI;

  if (!uri) {
    console.warn("⚠️  Aviso: MONGO_URI não está definido no .env. Ignorando a conexão com o banco de dados.");
    return false;
  }

  try {
    await mongoose.connect(uri, {
      dbName: "database"
    });
    console.log("✅ Conectado ao MongoDB com sucesso!");
    return true;
  } catch (error) {
    console.error("❌ Erro ao conectar ao MongoDB:", error);
    process.exit(1);
  }
}
