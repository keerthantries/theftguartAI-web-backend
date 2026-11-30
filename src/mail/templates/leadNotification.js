import {
  renderLayout,
  escapeHtml,
  leadTable,
  quoteBlock,
  button,
  paragraph,
  sectionLabel,
  contactCard,
  modulesPanel,
  divider,
  INK,
  MUTE,
  SOFT,
  LINE,
  FONT,
} from "./layout.js";

function formatDate(value) {
  const parsed = value ? new Date(value) : new Date();
  const date = Number.isNaN(parsed.getTime()) ? new Date() : parsed;
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  }).format(date);
}

export function leadNotification(lead = {}) {
  const modules = (Array.isArray(lead.aiModules) ? lead.aiModules : []).filter(
    (m) => String(m ?? "").trim() !== "",
  );
  const fullName =
    [lead.firstName, lead.lastName].filter(Boolean).join(" ").trim() ||
    "Website visitor";
  const email = String(lead.email || "").trim();
  const planLabel = [
    lead.plan?.name,
    lead.plan?.priceLabel ? `(${lead.plan.priceLabel})` : "",
  ]
    .filter(Boolean)
    .join(" ");

  const subject = `New demo request — ${fullName}${lead.location ? `, ${lead.location}` : ""}`;

  const details = leadTable([
    { label: "Business", value: lead.businessType },
    { label: "Location", value: lead.location },
    { label: "Plan", value: planLabel || "Not selected" },
    { label: "Consent", value: lead.consent ? "Given" : "Not given" },
    { label: "Received", value: formatDate(lead.createdAt) },
    { label: "Page", value: lead.page },
  ]);

  const message = lead.message
    ? `${sectionLabel("Message")}${quoteBlock(lead.message)}`
    : "";

  const replyHref = email
    ? `mailto:${encodeURIComponent(email).replace(/%40/g, "@")}?subject=${encodeURIComponent(
        "Re: your VSAAS Surveillance enquiry",
      )}`
    : "";

  const content = `
    ${paragraph(
      "A new enquiry arrived through the website contact form. Please respond within 48 hours.",
      { margin: "0 0 20px" },
    )}
    ${contactCard({ ...lead, firstName: fullName })}
    ${
      modules.length
        ? `${sectionLabel(`Selected AI modules (${modules.length})`)}${modulesPanel(modules)}`
        : ""
    }
    ${sectionLabel("Request details")}
    ${details}
    ${message}
    ${divider()}
    ${replyHref ? button(replyHref, `Reply to ${fullName}`, { full: true }) : ""}
    <p style="margin:18px 0 0;padding:14px 16px;background:${SOFT};border:1px solid ${LINE};border-radius:8px;font-family:${FONT};font-size:12px;line-height:1.7;color:${MUTE};">
      <strong style="color:${INK};">Automated notification.</strong>
      This lead is also saved in the VSAAS admin dashboard.
    </p>`;

  const text = [
    `New demo request — ${fullName}`,
    "",
    `Name: ${fullName}`,
    `Email: ${email || "-"}`,
    `Phone: ${lead.phone || "-"}`,
    lead.businessType ? `Business: ${lead.businessType}` : null,
    lead.location ? `Location: ${lead.location}` : null,
    `Plan: ${planLabel || "Not selected"}`,
    modules.length ? `Selected AI modules: ${modules.join(", ")}` : null,
    `Received: ${formatDate(lead.createdAt)}`,
    lead.message ? `\nMessage:\n${lead.message}` : null,
    "",
    "The lead is also saved in the admin dashboard.",
  ]
    .filter((line) => line !== null)
    .join("\n");

  return {
    subject,
    html: renderLayout({
      eyebrow: "New lead",
      heading: "New demo request",
      preheader: `${fullName} from ${lead.location || "the website"} wants a VSAAS demo.`,
      content,
    }),
    text,
  };
}
