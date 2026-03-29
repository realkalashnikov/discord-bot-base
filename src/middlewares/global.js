/**
 * Middlewares Globais da Aplicação
 * 
 * Esses middlewares são executados ANTES de qualquer função local e do Validator interno.
 * Excelente para sistemas de "Manutenção", "Blacklist Global", "Logs de Analytics Custom", etc.
 */

/**
 * Middleware Global de Comandos (Slash e Prefix)
 * @returns {Promise<boolean>} true para permitir, false para bloquear.
 */
export async function globalCommandMiddleware(ctx, command, client) {
  // Exemplo: if (client.isMaintenance) return false;
  return true;
}

/**
 * Middleware Global de Componentes (Botões, Modais, Selects)
 * @returns {Promise<boolean>} true para permitir, false para bloquear.
 */
export async function globalComponentMiddleware(interaction, component, client, params) {
  return true;
}

/**
 * Middleware Global de Eventos
 * @returns {Promise<boolean>} true para permitir, false para bloquear.
 */
export async function globalEventMiddleware(event, args, client) {
  return true;
}
