/**
 * Implementa escutas globais no processo do Node.js/Bun
 * para evitar que o bot desligue "crashing" por erros não tratados.
 */
export function setupAntiCrash() {
  process.on("unhandledRejection", (reason, promise) => {
    console.error("🚫 [Anti-Crash] | Unhandled Rejection at:");
    console.error(promise);
    console.error("Motivo:", reason);
  });

  process.on("uncaughtException", (err, origin) => {
    console.error("🚫 [Anti-Crash] | Uncaught Exception:");
    console.error(err, origin);
  });

  process.on("uncaughtExceptionMonitor", (err, origin) => {
    console.error("🚫 [Anti-Crash] | Uncaught Exception Monitor:");
    console.error(err, origin);
  });
}
