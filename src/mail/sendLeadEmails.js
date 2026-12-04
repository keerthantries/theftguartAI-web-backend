import { env } from "../config/env.js";
import { isMailConfigured, sendMail } from "./transport.js";
import { leadNotification } from "./templates/leadNotification.js";
import { leadAutoReply } from "./templates/leadAutoReply.js";

function normalizeModules(value) {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof value === "string" && value.trim()) {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) {
        return parsed.map((item) => String(item).trim()).filter(Boolean);
      }
    } catch {
      /* not JSON — treat as a comma list */
    }
    return value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

function plainLead(lead) {
  if (!lead) return null;
  const data = typeof lead.toObject === "function" ? lead.toObject() : lead;
  return {
    ...data,
    aiModules: normalizeModules(data.aiModules),
    plan: data.plan || {},
  };
}

/**
 * Sends the internal "new lead" notification plus an optional auto-reply to
 * the visitor. Both run in parallel; a failure in one never blocks the other.
 */
export async function sendLeadEmails(lead) {
  if (!isMailConfigured()) return { skipped: true };

  const data = plainLead(lead);
  if (!data) return { skipped: true };

  const tasks = [];

  if (env.mail.leadInbox) {
    tasks.push(
      sendMail({
        to: env.mail.leadInbox,
        replyTo: data.email,
        ...leadNotification(data),
      }),
    );
  }

  if (env.mail.autoReply && data.email) {
    tasks.push(
      sendMail({
        to: data.email,
        replyTo: env.mail.leadInbox || env.mail.from,
        ...leadAutoReply(data),
      }),
    );
  }

  const results = await Promise.allSettled(tasks);
  results.forEach((result) => {
    if (result.status === "rejected") {
      console.error("[mail] lead email failed:", result.reason?.message || result.reason);
    }
  });

  return results;
}

/** Fire-and-forget wrapper for request handlers — never throws. */
export function sendLeadEmailsInBackground(lead) {
  sendLeadEmails(lead).catch((error) => {
    console.error("[mail] lead email job crashed:", error?.message || error);
  });
}
