import dns from "node:dns";
import mongoose from "mongoose";
import { env } from "./env.js";

// Some VPN/proxy DNS resolvers break Node's SRV lookups. Opt-in override.
if (env.dnsServers.length) dns.setServers(env.dnsServers);

mongoose.set("strictQuery", true);
// Fail fast instead of buffering when the database is unreachable.
mongoose.set("bufferCommands", false);

export async function connectDB() {
  mongoose.connection.on("connected", () => {
    console.log("[db] connected");
  });
  mongoose.connection.on("error", (error) => {
    console.error("[db] error", error.message);
  });
  mongoose.connection.on("disconnected", () => {
    console.warn("[db] disconnected");
  });

  await mongoose.connect(env.mongoUri, {
    serverSelectionTimeoutMS: 10000,
    maxPoolSize: 10,
  });

  return mongoose.connection;
}

export async function disconnectDB() {
  await mongoose.disconnect();
}
