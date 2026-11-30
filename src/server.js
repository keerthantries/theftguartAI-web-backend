import { createServer } from "node:http";
import app from "./app.js";
import { env } from "./config/env.js";
import { connectDB, disconnectDB } from "./config/db.js";
import { verifyMailer } from "./mail/transport.js";

async function start() {
  try {
    await connectDB();
  } catch (error) {
    console.error("[startup] could not connect to MongoDB:", error.message);
    process.exit(1);
  }

  const server = createServer(app);
  server.listen(env.port, () => {
    console.log(`[api] listening on http://localhost:${env.port}`);
    verifyMailer();
  });

  let closing = false;
  const shutdown = (signal) => {
    if (closing) return;
    closing = true;
    console.log(`[api] ${signal} received, shutting down`);
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000).unref();
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

process.on("unhandledRejection", (error) => {
  console.error("[unhandledRejection]", error);
  process.exit(1);
});

process.on("uncaughtException", (error) => {
  console.error("[uncaughtException]", error);
  process.exit(1);
});

start();
