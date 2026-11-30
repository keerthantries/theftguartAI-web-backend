/**
 * Shared HTML email shell. Table-based + inline styles so it renders in
 * Gmail, Outlook and Apple Mail without relying on an external stylesheet.
 */

const BRAND = "#99000e";
const NAVY = "#1a1012";
const INK = "#1c1416";
const MUTE = "#6f6264";
const LINE = "#eae3e0";
const SOFT = "#faf8f7";
const LOGO =
  "https://res.cloudinary.com/doqbjnliq/image/upload/v1794996001/logo-black_acmx2e.png";

const FONT = "Arial,Helvetica,sans-serif";

export function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function truncate(value, max = 240) {
  const text = String(value ?? "").trim();
  return text.length > max ? `${text.slice(0, max).trimEnd()}…` : text;
}

function header() {
  return `
    <tr>
      <td class="px" style="padding:26px 34px 22px;background:#ffffff;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
          <tr>
            <td valign="middle">
              <img
                src="${LOGO}"
                alt="VSAAS Surveillance"
                height="30"
                style="display:block;height:30px;width:auto;max-width:100%;border:0;outline:none;text-decoration:none;font-family:${FONT};font-size:19px;font-weight:700;letter-spacing:0.04em;color:${INK};"
              />
            </td>
            <td valign="middle" align="right" style="font-family:${FONT};font-size:10px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;color:#a39698;">
              AI&nbsp;Surveillance
            </td>
          </tr>
        </table>
      </td>
    </tr>
    <tr>
      <td bgcolor="${BRAND}" style="height:3px;line-height:3px;font-size:0;background:${BRAND};">&nbsp;</td>
    </tr>`;
}

function heroBlock(hero) {
  return `
    <tr>
      <td class="px" bgcolor="${NAVY}" style="padding:38px 34px 34px;background:${NAVY};">
        ${
          hero.eyebrow
            ? `<p style="margin:0 0 12px;font-family:${FONT};font-size:10px;font-weight:700;letter-spacing:0.18em;text-transform:uppercase;color:#ff9aa4;">${escapeHtml(hero.eyebrow)}</p>`
            : ""
        }
        <h1 style="margin:0;font-family:${FONT};font-size:28px;line-height:1.25;color:#ffffff;font-weight:700;letter-spacing:-0.01em;">
          ${escapeHtml(hero.heading || "")}
        </h1>
        ${
          hero.sub
            ? `<p style="margin:12px 0 0;font-family:${FONT};font-size:14px;line-height:1.7;color:#c9bec0;">${escapeHtml(hero.sub)}</p>`
            : ""
        }
      </td>
    </tr>`;
}

export function renderLayout({
  preheader = "",
  eyebrow = "",
  heading = "",
  hero = null,
  content = "",
}) {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="light" />
    <meta name="supported-color-schemes" content="light" />
    <title>${escapeHtml(hero?.heading || heading)}</title>
    <style>
      @media only screen and (max-width: 620px) {
        .px { padding-left: 20px !important; padding-right: 20px !important; }
        .outer { padding: 20px 10px !important; }
        h1 { font-size: 24px !important; }
      }
    </style>
  </head>
  <body style="margin:0;padding:0;background:#f6f4f3;-webkit-text-size-adjust:100%;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">
      ${escapeHtml(preheader)}
    </div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f6f4f3;">
      <tr>
        <td class="outer" align="center" style="padding:36px 16px;">
          <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background:#ffffff;border:1px solid #e9e4e2;border-radius:12px;overflow:hidden;">
            ${header()}
            ${hero ? heroBlock(hero) : ""}
            <tr>
              <td class="px" style="padding:${hero ? "32px 34px 30px" : "34px 34px 30px"};">
                ${
                  !hero && eyebrow
                    ? `<p style="margin:0 0 10px;font-family:${FONT};font-size:10px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;color:${BRAND};">${escapeHtml(eyebrow)}</p>`
                    : ""
                }
                ${
                  !hero && heading
                    ? `<h1 style="margin:0 0 14px;font-family:${FONT};font-size:24px;line-height:1.3;color:${INK};font-weight:700;letter-spacing:-0.01em;">${escapeHtml(heading)}</h1>`
                    : ""
                }
                ${content}
              </td>
            </tr>
            <tr>
              <td class="px" style="padding:22px 34px 24px;border-top:1px solid ${LINE};background:#fbfaf9;">
                <p style="margin:0 0 4px;font-family:${FONT};font-size:12px;font-weight:700;color:${INK};">
                  VSAAS Surveillance Technologies
                </p>
                <p style="margin:0 0 8px;font-family:${FONT};font-size:12px;line-height:1.6;color:${MUTE};">
                  Capital Park, Madhapur, Hyderabad, Telangana 500081, India
                </p>
                <p style="margin:0;font-family:${FONT};font-size:12px;line-height:1.8;color:${MUTE};">
                  <a href="mailto:info@vsaastechnologies.com" style="color:${BRAND};text-decoration:none;">info@vsaastechnologies.com</a>
                  &nbsp;·&nbsp;
                  <a href="tel:+918125291166" style="color:${BRAND};text-decoration:none;">+91 8125291166</a>
                  &nbsp;·&nbsp;
                  <a href="https://vsaastechnologies.com" style="color:${BRAND};text-decoration:none;">vsaastechnologies.com</a>
                </p>
              </td>
            </tr>
          </table>
          <p style="margin:18px 0 0;font-family:${FONT};font-size:11px;line-height:1.6;color:#a39698;">
            Intelligent Security. Proactive Protection.
          </p>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export function pill(text, { bg = "#fdecee", color = BRAND } = {}) {
  return `<span style="display:inline-block;padding:5px 11px;border-radius:999px;background:${bg};color:${color};font-family:${FONT};font-size:10px;font-weight:700;letter-spacing:0.11em;text-transform:uppercase;">${escapeHtml(text)}</span>`;
}

export function chips(items, { empty = "No add-on modules selected" } = {}) {
  const list = (Array.isArray(items) ? items : []).filter(
    (item) => String(item ?? "").trim() !== "",
  );

  if (!list.length) {
    return `<span style="font-family:${FONT};font-size:13px;color:${MUTE};font-style:italic;">${escapeHtml(empty)}</span>`;
  }

  return list
    .map(
      (item) =>
        `<span style="display:inline-block;margin:0 6px 7px 0;padding:6px 12px;border-radius:999px;background:#fdecee;border:1px solid #f3d3d7;color:${BRAND};font-family:${FONT};font-size:12px;font-weight:700;line-height:1.4;">${escapeHtml(item)}</span>`,
    )
    .join("");
}

export function leadTable(rows) {
  const visible = (Array.isArray(rows) ? rows : []).filter(
    (row) =>
      row &&
      row.value !== undefined &&
      row.value !== null &&
      String(row.value).trim() !== "",
  );

  if (!visible.length) return "";

  const body = visible
    .map(
      (row, index) => `
        <tr>
          <td valign="top" style="padding:12px 18px;font-family:${FONT};font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:${MUTE};white-space:nowrap;width:110px;${
            index > 0 ? `border-top:1px solid ${LINE};` : ""
          }">
            ${escapeHtml(row.label)}
          </td>
          <td valign="top" style="padding:12px 18px;font-family:${FONT};font-size:14px;line-height:1.55;color:${INK};${
            index > 0 ? `border-top:1px solid ${LINE};` : ""
          }">
            ${row.html || escapeHtml(row.value)}
          </td>
        </tr>`,
    )
    .join("");

  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid ${LINE};border-radius:10px;border-collapse:separate;background:#ffffff;">${body}</table>`;
}

export function quoteBlock(text) {
  return `<div style="padding:14px 18px;background:${SOFT};border:1px solid ${LINE};border-left:3px solid ${BRAND};border-radius:0 8px 8px 0;font-family:${FONT};font-size:14px;line-height:1.7;color:${INK};">
    ${escapeHtml(text).replace(/\r?\n/g, "<br />")}
  </div>`;
}

export function button(href, label, { full = false } = {}) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:6px 0 0;${full ? "width:100%;" : ""}">
    <tr>
      <td align="center" bgcolor="${BRAND}" style="border-radius:8px;background:${BRAND};">
        <a href="${escapeHtml(href)}" style="display:block;padding:14px 28px;font-family:${FONT};font-size:14px;font-weight:700;letter-spacing:0.01em;color:#ffffff;text-decoration:none;border-radius:8px;">
          ${escapeHtml(label)}
        </a>
      </td>
    </tr>
  </table>`;
}

/** `text` is rendered as raw HTML — escape any user data before passing it in. */
export function paragraph(
  text,
  { size = 14, color = MUTE, margin = "0 0 16px" } = {},
) {
  return `<p style="margin:${margin};font-family:${FONT};font-size:${size}px;line-height:1.7;color:${color};">
    ${text}
  </p>`;
}

export function sectionLabel(text) {
  return `<p style="margin:26px 0 10px;font-family:${FONT};font-size:11px;font-weight:700;letter-spacing:0.13em;text-transform:uppercase;color:${MUTE};">
    ${escapeHtml(text)}
  </p>`;
}

export function divider() {
  return `<div style="margin:26px 0;border-top:1px solid ${LINE};line-height:0;font-size:0;">&nbsp;</div>`;
}

/** Compact numbered timeline. items: [[title, text], ...] */
export function steps(items) {
  const list = Array.isArray(items) ? items : [];
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
    ${list
      .map(
        ([title, text], i) => `
      <tr>
        <td valign="top" width="36" style="width:36px;padding:0 0 14px;">
          <div style="width:24px;height:24px;border-radius:999px;background:${BRAND};color:#ffffff;font-family:${FONT};font-size:12px;font-weight:700;line-height:24px;text-align:center;">${i + 1}</div>
        </td>
        <td valign="top" style="padding:2px 0 14px;font-family:${FONT};font-size:14px;line-height:1.55;color:${MUTE};">
          <strong style="color:${INK};">${escapeHtml(title)}</strong> — ${escapeHtml(text)}
        </td>
      </tr>`,
      )
      .join("")}
  </table>`;
}

export function contactCard(lead) {
  const name = lead.firstName || "Website visitor";
  const initial = escapeHtml(name.trim().charAt(0).toUpperCase() || "?");
  const phone = String(lead.phone || "").replace(/[^\d+]/g, "");
  const email = String(lead.email || "").trim();

  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid ${LINE};border-radius:10px;background:#ffffff;">
    <tr>
      <td style="padding:16px 18px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
          <tr>
            <td valign="middle" width="46" style="width:46px;">
              <div style="width:42px;height:42px;border-radius:999px;background:${BRAND};color:#ffffff;font-family:${FONT};font-size:16px;font-weight:700;line-height:42px;text-align:center;">
                ${initial}
              </div>
            </td>
            <td valign="middle" style="padding-left:14px;font-family:${FONT};">
              <div style="font-size:15px;font-weight:700;color:${INK};line-height:1.4;">
                ${escapeHtml(name)}
              </div>
              <div style="margin-top:2px;font-size:12px;line-height:1.6;color:${MUTE};">
                ${
                  email
                    ? `<a href="mailto:${escapeHtml(email)}" style="color:${MUTE};text-decoration:none;">${escapeHtml(email)}</a>`
                    : ""
                }
                ${
                  lead.phone
                    ? `${email ? "&nbsp;·&nbsp;" : ""}<a href="tel:${escapeHtml(phone)}" style="color:${MUTE};text-decoration:none;">${escapeHtml(lead.phone)}</a>`
                    : ""
                }
              </div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>`;
}

export function modulesPanel(modules) {
  return `<div style="padding:14px 16px 8px;background:${SOFT};border:1px solid ${LINE};border-radius:10px;">
    ${chips(modules)}
  </div>`;
}

export { BRAND, NAVY, INK, MUTE, LINE, SOFT, FONT };
