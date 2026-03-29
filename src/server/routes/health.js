export default {
  register(server) {
    server.get("/health", async (request, reply) => {
      return { status: "ok", uptime: process.uptime() };
    });
  },
};
