import i18next from "i18next";
import Backend from "i18next-fs-backend";
import { join } from "path";
import { readdirSync } from "fs";

export async function setupI18n() {
  const localesPath = join(process.cwd(), "locales");

  // Get all directories in locales/ to act as language codes
  let languages = [];
  try {
    languages = readdirSync(localesPath, { withFileTypes: true })
      .filter((dirent) => dirent.isDirectory())
      .map((dirent) => dirent.name);
  } catch (err) {
    console.warn("⚠️  Aviso: Pasta 'locales/' não encontrada ou vazia. Traduções não serão carregadas.");
  }

  await i18next.use(Backend).init({
    initImmediate: false,
    fallbackLng: "en",
    preload: languages,
    backend: {
      loadPath: join(localesPath, "{{lng}}", "{{ns}}.json"),
    },
    ns: ["commands", "common"],
    defaultNS: "commands",
  });

  console.log(`🌍 i18n carregado. Idiomas: ${languages.join(", ") || "nenhum"}`);
  return i18next;
}

// Helper para obter tradução facilmente baseada no locale do server/usuário
export function t(key, locale = "en", options = {}) {
  return i18next.t(key, { lng: locale, ...options });
}
