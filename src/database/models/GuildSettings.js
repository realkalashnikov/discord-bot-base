import mongoose from "mongoose";

const guildSettingsSchema = new mongoose.Schema({
  guildId: { type: String, required: true, unique: true },
  prefix: { type: String, default: "!" },
  locale: { type: String, default: "en" },
});

export const GuildSettings = mongoose.model("GuildSettings", guildSettingsSchema);

// Cache em memória para evitar queries a cada mensagem
const cache = new Map();
const localeCache = new Map();

/**
 * Retorna o prefix do servidor (com cache).
 * @param {string} guildId
 * @returns {Promise<string>}
 */
export async function getPrefix(guildId) {
  if (!guildId) return process.env.PREFIX || "!";

  if (cache.has(guildId)) return cache.get(guildId);

  try {
    const settings = await GuildSettings.findOne({ guildId });
    const prefix = settings?.prefix || process.env.PREFIX || "!";
    cache.set(guildId, prefix);
    return prefix;
  } catch {
    return process.env.PREFIX || "!";
  }
}

/**
 * Altera o prefix do servidor e atualiza o cache.
 * @param {string} guildId
 * @param {string} newPrefix
 */
export async function setPrefix(guildId, newPrefix) {
  await GuildSettings.findOneAndUpdate(
    { guildId },
    { prefix: newPrefix },
    { upsert: true },
  );
  cache.set(guildId, newPrefix);
}

/**
 * Invalida o cache de um servidor.
 * @param {string} guildId
 */
export function invalidatePrefixCache(guildId) {
  cache.delete(guildId);
}

/**
 * Retorna o idioma do servidor (com cache).
 * @param {string} guildId
 * @returns {Promise<string>}
 */
export async function getLocale(guildId) {
  if (!guildId) return "en";

  if (localeCache.has(guildId)) return localeCache.get(guildId);

  try {
    const settings = await GuildSettings.findOne({ guildId });
    const loc = settings?.locale || "en";
    localeCache.set(guildId, loc);
    return loc;
  } catch {
    return "en";
  }
}

/**
 * Altera o idioma do servidor e atualiza o cache.
 * @param {string} guildId
 * @param {string} newLocale
 */
export async function setLocale(guildId, newLocale) {
  await GuildSettings.findOneAndUpdate(
    { guildId },
    { locale: newLocale },
    { upsert: true }
  );
  localeCache.set(guildId, newLocale);
}
