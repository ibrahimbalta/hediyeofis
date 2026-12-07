import { Resend } from "resend";

const resendApiKey = process.env.RESEND_API_KEY;
const emailFrom = process.env.EMAIL_FROM || "Hediye Ofis <bildirim@hediyeofis.com>";

let resendClient: Resend | null = null;

function getResendClient(): Resend | null {
  if (!resendApiKey) return null;
  if (!resendClient) {
    resendClient = new Resend(resendApiKey);
  }
  return resendClient;
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Only absolute http(s) URLs are allowed in CTA links. */
function safeUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

export interface SendEmailPayload {
  to: string;
  subject: string;
  title: string;
  /** Plain text. It is HTML-escaped by the template; do not pass HTML. */
  body: string;
  ctaLabel?: string;
  ctaUrl?: string;
}

export function buildBrandedHtml(payload: SendEmailPayload): string {
  const url = payload.ctaUrl ? safeUrl(payload.ctaUrl) : null;
  const ctaBlock =
    payload.ctaLabel && url
      ? `<div style="margin: 28px 0;">
          <a href="${escapeHtml(url)}" style="display:inline-block;background:#7B1738;color:#FFFFFF;text-decoration:none;font-weight:600;padding:12px 24px;border-radius:10px;border:1px solid #D7B66D;">
            ${escapeHtml(payload.ctaLabel)}
          </a>
        </div>`
      : "";

  const bodyHtml = escapeHtml(payload.body).replace(/\r?\n/g, "<br />");

  return `
  <!doctype html>
  <html lang="tr">
    <body style="margin:0;padding:0;background:#FAF6EF;font-family:Arial,Helvetica,sans-serif;color:#30232A;">
      <div style="max-width:560px;margin:24px auto;background:#FFFFFF;border:1px solid #EDE5DC;border-radius:16px;overflow:hidden;">
        <div style="background:#541329;padding:24px 28px;border-bottom:3px solid #D7B66D;">
          <div style="font-size:22px;font-weight:700;color:#FFFFFF;">Hediye <span style="color:#D7B66D;">Ofis</span></div>
          <div style="font-size:12px;color:#F5EBDF;margin-top:4px;">Ofiste mutluluk paylaşılır!</div>
        </div>
        <div style="padding:28px;">
          <h1 style="margin:0 0 12px;font-size:20px;color:#541329;">${escapeHtml(payload.title)}</h1>
          <p style="margin:0;line-height:1.65;font-size:15px;color:#3B292E;">${bodyHtml}</p>
          ${ctaBlock}
          <hr style="border:none;border-top:1px solid #EDE5DC;margin:28px 0 16px;" />
          <p style="margin:0;font-size:12px;color:#82747B;">
            Bu e-posta <strong>Hediye Ofis</strong> ofis içi gizli hediyeleşme platformu tarafından gönderilmiştir.
          </p>
        </div>
      </div>
    </body>
  </html>`;
}

export async function sendBrandedEmail(payload: SendEmailPayload): Promise<boolean> {
  const client = getResendClient();
  if (!client) {
    if (process.env.NODE_ENV !== "test") {
      console.info(
        `[Hediye Ofis Email Dev Log] To: ${payload.to} | Subject: ${payload.subject}`
      );
    }
    return false;
  }

  try {
    await client.emails.send({
      from: emailFrom,
      to: payload.to,
      subject: payload.subject,
      html: buildBrandedHtml(payload),
    });
    return true;
  } catch (error) {
    console.error("[Hediye Ofis Resend Error]", error);
    return false;
  }
}
