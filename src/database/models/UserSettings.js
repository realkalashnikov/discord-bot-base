import mongoose from "mongoose";

const userSettingsSchema = new mongoose.Schema({
  userId: { type: String, required: true, unique: true },
  locale: { type: String, default: null }, // Null significa usar o nativo do Discord (en)
});

export const UserSettings = mongoose.model("UserSettings", userSettingsSchema);

// Cache em memória
const localeCache = new Map();

/**
 * Retorna o idioma salvo pelo usuário (com cache).
 * @param {string} userId
 * @returns {Promise<string|null>}
 */
export async function getUserLocale(userId) {
  if (!userId) return null;

  if (localeCache.has(userId)) return localeCache.get(userId);

  try {
    const settings = await UserSettings.findOne({ userId });
    const loc = settings?.locale || null;
    localeCache.set(userId, loc);
    return loc;
  } catch {
    return null;
  }
}

/**
 * Altera o idioma preferido do usuário e atualiza o cache.
 * @param {string} userId
 * @param {string} newLocale
 */
export async function setUserLocale(userId, newLocale) {
  await UserSettings.findOneAndUpdate(
    { userId },
    { locale: newLocale },
    { upsert: true }
  );
  localeCache.set(userId, newLocale);
}
