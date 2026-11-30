import nodemailer from "nodemailer";
import { env } from "../config/env.js";

let transporter = null;

export function isMailConfigured() {
  const { host, user, pass } = env.smtp;
  return Boolean(host && user && pass);
}

function getTransporter() {
  if (!isMailConfigured()) return null;

  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.secure,
      auth: { user: env.smtp.user, pass: env.smtp.pass },
      pool: true,
      maxConnections: 3,
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 20_000,
    });
  }

  return transporter;
}

/**
 * Send one email. Returns `{ skipped: true }` when SMTP is not configured so
 * the API keeps working in local development without credentials.
 */
export async function sendMail({ to, subject, html, text, replyTo }) {
  const tx = getTransporter();
  if (!tx) {
    console.warn(`[mail] SMTP not configured — skipped "${subject}" (to ${to})`);
    return { skipped: true };
  }

  const info = await tx.sendMail({
    from: env.mail.from,
    to,
    replyTo,
    subject,
    html,
    text,
  });

  console.log(
    `[mail] sent "${subject}" to ${to} (id ${info.messageId}, accepted ${info.accepted?.length ?? 0}, rejected ${info.rejected?.length ?? 0})`,
  );
  if (info.rejected?.length) {
    console.warn(`[mail] recipients rejected by SMTP: ${info.rejected.join(", ")}`);
  }
  return info;
}

/** Optional startup check — logs a clear warning instead of crashing. */
export async function verifyMailer() {
  const tx = getTransporter();
  if (!tx) {
    console.warn("[mail] SMTP not configured — emails are disabled");
    return false;
  }

  try {
    await tx.verify();
    console.log(
      `[mail] SMTP ready via ${env.smtp.host}:${env.smtp.port} — notifications go to ${env.mail.leadInbox || "NOT SET"}`,
    );
    return true;
  } catch (error) {
    console.error("[mail] SMTP verification failed:", error.message);
    return false;
  }
}
