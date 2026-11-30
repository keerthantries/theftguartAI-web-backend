import {
  renderLayout,
  escapeHtml,
  truncate,
  leadTable,
  quoteBlock,
  button,
  paragraph,
  sectionLabel,
  modulesPanel,
  steps,
  INK,
  MUTE,
  SOFT,
  LINE,
  BRAND,
  FONT,
} from "./layout.js";

export function leadAutoReply(lead = {}) {
  const modules = (Array.isArray(lead.aiModules) ? lead.aiModules : []).filter(
    (m) => String(m ?? "").trim() !== "",
  );
  const firstName = String(lead.firstName || "").trim() || "there";
  const planLabel = [
    lead.plan?.name,
    lead.plan?.priceLabel ? `(${lead.plan.priceLabel})` : "",
  ]
    .filter(Boolean)
    .join(" ");
  const message = truncate(lead.message, 240);

  const subject = `We received your request, ${firstName} — VSAAS Surveillance`;

  // Empty values are dropped automatically by leadTable
  const summary = leadTable([
    { label: "Business", value: lead.businessType },
    { label: "Location", value: lead.location },
    { label: "Plan", value: planLabel },
  ]);

  const content = `
    ${paragraph(
      `Thanks for reaching out. A VSAAS specialist will contact you within <strong style="color:${INK};">48 hours</strong> — usually sooner.`,
      { margin: "0 0 4px" },
    )}
    ${summary ? `${sectionLabel("Your request")}${summary}` : ""}
    ${
      modules.length
        ? `${sectionLabel(`Selected modules (${modules.length})`)}${modulesPanel(modules)}`
        : ""
    }
    ${message ? `${sectionLabel("Your message")}${quoteBlock(message)}` : ""}
    ${sectionLabel("What happens next")}
    ${steps([
      ["Review", "we study your stores, cameras and requirements."],
      ["Call", "a specialist reaches out to you."],
      ["Demo", "see the AI dashboard on your own use case."],
    ])}
    <div style="height:6px;line-height:6px;font-size:0;">&nbsp;</div>
    ${button("https://vsaastechnologies.com/#platform", "Explore the platform")}
    <p style="margin:24px 0 0;padding:14px 16px;background:${SOFT};border:1px solid ${LINE};border-radius:8px;font-family:${FONT};font-size:12px;line-height:1.7;color:${MUTE};">
      Need to add something? Reply to this email or call
      <a href="tel:+918125291166" style="color:${BRAND};text-decoration:none;font-weight:700;">+91 8125291166</a>.
    </p>`;

  // null = omitted; "" = intentional blank line
  const text = [
    `Hi ${firstName},`,
    "",
    "Thanks for contacting VSAAS Surveillance. A specialist will contact you within 48 hours.",
    "",
    lead.businessType ? `Business: ${lead.businessType}` : null,
    lead.location ? `Location: ${lead.location}` : null,
    planLabel ? `Plan: ${planLabel}` : null,
    modules.length ? `Selected modules: ${modules.join(", ")}` : null,
    message ? `\nYour message:\n${message}` : null,
    "",
    "What happens next:",
    "1. Review - we study your stores, cameras and requirements.",
    "2. Call - a specialist reaches out to you.",
    "3. Demo - see the AI dashboard on your own use case.",
    "",
    "Need to add something? Reply to this email or call +91 8125291166.",
    "",
    "VSAAS Surveillance Technologies",
  ]
    .filter((line) => line !== null)
    .join("\n");

  return {
    subject,
    html: renderLayout({
      hero: {
        eyebrow: "Request received",
        heading: `Thank you, ${firstName}`,
        sub: "Your enquiry is with our AI security team.",
      },
      preheader: "A specialist will contact you within 48 hours.",
      content,
    }),
    text,
  };
}
