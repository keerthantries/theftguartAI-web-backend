import nodemailer from "nodemailer";
import { env } from "../config/env.js";

let transporter = null;

function isResendConfigured() {
  return Boolean(env.resend?.apiKey);
}

function isSmtpConfigured() {
  const { host, user, pass } = env.smtp;
  return Boolean(host && user && pass);
}

/**
 * Resolve active mail provider:
 * - Honors explicit MAIL_PROVIDER ("resend" or "smtp") when configured.
 * - Otherwise prefers Resend when RESEND_API_KEY is set, falling back to SMTP.
 */
export function getMailProvider() {
  const preferred = env.mail.provider;
  if (preferred === "smtp") return isSmtpConfigured() ? "smtp" : null;
  if (preferred === "resend") return isResendConfigured() ? "resend" : null;
  if (isResendConfigured()) return "resend";
  if (isSmtpConfigured()) return "smtp";
  return null;
}

export function isMailConfigured() {
  return getMailProvider() !== null;
}

function getTransporter() {
  if (!isSmtpConfigured()) return null;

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

async function sendViaResend({ to, subject, html, text, replyTo }) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.resend.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: env.mail.from,
      to: Array.isArray(to) ? to : [to],
      reply_to: replyTo || undefined,
      subject,
      html,
      text,
    }),
    signal: AbortSignal.timeout(15_000),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`Resend HTTP ${res.status}: ${detail}`);
  }

  const data = await res.json().catch(() => ({}));
  console.log(
    `[mail] sent via Resend "${subject}" to ${to} (id ${data.id || "unknown"})`,
  );
  return data;
}

/**
 * Send one email via Resend (when RESEND_API_KEY is set) or SMTP fallback.
 * Returns `{ skipped: true }` when neither is configured so the API keeps
 * working in local development without credentials.
 */
export async function sendMail({ to, subject, html, text, replyTo }) {
  const provider = getMailProvider();
  if (!provider) {
    console.warn(`[mail] Email not configured — skipped "${subject}" (to ${to})`);
    return { skipped: true };
  }

  if (provider === "resend") {
    return sendViaResend({ to, subject, html, text, replyTo });
  }

  const tx = getTransporter();
  const info = await tx.sendMail({
    from: env.mail.from,
    to,
    replyTo,
    subject,
    html,
    text,
  });

  console.log(
    `[mail] sent via SMTP "${subject}" to ${to} (id ${info.messageId}, accepted ${info.accepted?.length ?? 0}, rejected ${info.rejected?.length ?? 0})`,
  );
  if (info.rejected?.length) {
    console.warn(`[mail] recipients rejected by SMTP: ${info.rejected.join(", ")}`);
  }
  return info;
}

/** Optional startup check — logs a clear warning instead of crashing. */
export async function verifyMailer() {
  const provider = getMailProvider();
  if (!provider) {
    console.warn("[mail] Email not configured — emails are disabled");
    return false;
  }

  if (provider === "resend") {
    console.log(
      `[mail] Resend ready (from ${env.mail.from}) — notifications go to ${env.mail.leadInbox || "NOT SET"}`,
    );
    return true;
  }

  const tx = getTransporter();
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
