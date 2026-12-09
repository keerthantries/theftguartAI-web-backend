import "dotenv/config";

function required(name, minLength = 1) {
  const value = (process.env[name] || "").trim();
  if (value.length < minLength) {
    throw new Error(
      `Missing or invalid env var ${name}${minLength > 1 ? ` (min ${minLength} chars)` : ""}`,
    );
  }
  return value;
}

const nodeEnv = process.env.NODE_ENV || "development";

export const env = {
  nodeEnv,
  isProduction: nodeEnv === "production",
  port: Number(process.env.PORT || 4000),
  mongoUri: required("MONGODB_URI"),
  jwtSecret: required("JWT_SECRET", 32),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "8h",
  corsOrigins: (process.env.CORS_ORIGINS || "http://localhost:3000")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
  dnsServers: (process.env.DNS_SERVERS || "")
    .split(",")
    .map((server) => server.trim())
    .filter(Boolean),
  trustProxy: process.env.TRUST_PROXY === "1",
  smtp: {
    host: (process.env.SMTP_HOST || "").trim(),
    port: Number(process.env.SMTP_PORT || 587),
    secure:
      process.env.SMTP_SECURE === "1" ||
      process.env.SMTP_SECURE === "true" ||
      Number(process.env.SMTP_PORT || 587) === 465,
    user: (process.env.SMTP_USER || "").trim(),
    pass: process.env.SMTP_PASS || "",
  },
  resend: {
    apiKey: (process.env.RESEND_API_KEY || "").trim(),
  },
  mail: {
    provider: (process.env.MAIL_PROVIDER || "").trim().toLowerCase(),
    from: (
      process.env.MAIL_FROM ||
      process.env.SMTP_USER ||
      "DarshaAI <no-reply@darshaai.com>"
    ).trim(),
    leadInbox: (
      process.env.MAIL_LEAD_INBOX ||
      process.env.ADMIN_EMAIL ||
      ""
    ).trim(),
    autoReply: process.env.MAIL_AUTO_REPLY !== "0",
  },
  admin: {
    email: (process.env.ADMIN_EMAIL || "").trim().toLowerCase(),
    password: process.env.ADMIN_PASSWORD || "",
    name: (process.env.ADMIN_NAME || "DarshaAI Admin").trim(),
  },
};
