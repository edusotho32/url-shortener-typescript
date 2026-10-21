import { createHandler } from "./app";
import { SqliteUrlRepository } from "./repository";

const repository = new SqliteUrlRepository();
const port = Number(Bun.env.PORT ?? 3000);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be an integer between 1 and 65535");
}

const server = Bun.serve({
  port,
  fetch: createHandler(repository),
});

console.log(`URL shortener listening on http://localhost:${server.port}`);

function shutdown(): void {
  server.stop();
  repository.close();
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
