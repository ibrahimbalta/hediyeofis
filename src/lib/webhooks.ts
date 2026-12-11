import { prisma } from "@/lib/prisma";

export interface CompanyWebhookSettings {
  slackWebhookUrl: string;
  teamsWebhookUrl: string;
  notifyOnNewEvent: boolean;
  notifyOnDraw: boolean;
  notifyOnReminder: boolean;
}

export const DEFAULT_WEBHOOK_SETTINGS: CompanyWebhookSettings = {
  slackWebhookUrl: "",
  teamsWebhookUrl: "",
  notifyOnNewEvent: true,
  notifyOnDraw: true,
  notifyOnReminder: true,
};

export interface WebhookAnnouncementPayload {
  title: string;
  message: string;
  ctaLabel: string;
  path?: string;
  meta?: Array<{ label: string; value: string }>;
}

/**
 * SSRF-safe validation for Slack Incoming Webhook URLs.
 */
export function isValidSlackWebhookUrl(raw: string): boolean {
  if (!raw.trim()) return true;
  try {
    const u = new URL(raw.trim());
    if (u.protocol !== "https:") return false;
    const host = u.hostname.toLowerCase();
    if (host !== "hooks.slack.com" && host !== "hooks.slack-gov.com") return false;
    return u.pathname.startsWith("/services/");
  } catch {
    return false;
  }
}

/**
 * SSRF-safe validation for Microsoft Teams Incoming Webhooks & Power Automate Workflows.
 */
export function isValidTeamsWebhookUrl(raw: string): boolean {
  if (!raw.trim()) return true;
  try {
    const u = new URL(raw.trim());
    if (u.protocol !== "https:") return false;
    const host = u.hostname.toLowerCase();
    return (
      host.endsWith(".webhook.office.com") ||
      host.endsWith(".logic.azure.com") ||
      host.endsWith(".api.powerplatform.com")
    );
  } catch {
    return false;
  }
}

export async function getCompanyWebhookSettings(
  companyId: string
): Promise<CompanyWebhookSettings> {
  const latest = await prisma.auditLog.findFirst({
    where: {
      companyId,
      action: "COMPANY_WEBHOOK_SETTINGS",
    },
    orderBy: { createdAt: "desc" },
    select: { metadata: true },
  });

  if (!latest?.metadata || typeof latest.metadata !== "object") {
    return { ...DEFAULT_WEBHOOK_SETTINGS };
  }

  const m = latest.metadata as Record<string, unknown>;
  return {
    slackWebhookUrl: typeof m.slackWebhookUrl === "string" ? m.slackWebhookUrl : "",
    teamsWebhookUrl: typeof m.teamsWebhookUrl === "string" ? m.teamsWebhookUrl : "",
    notifyOnNewEvent: typeof m.notifyOnNewEvent === "boolean" ? m.notifyOnNewEvent : true,
    notifyOnDraw: typeof m.notifyOnDraw === "boolean" ? m.notifyOnDraw : true,
    notifyOnReminder: typeof m.notifyOnReminder === "boolean" ? m.notifyOnReminder : true,
  };
}

export async function saveCompanyWebhookSettings(
  companyId: string,
  actorId: string,
  settings: CompanyWebhookSettings,
  ipAddress?: string
): Promise<CompanyWebhookSettings> {
  const cleaned: CompanyWebhookSettings = {
    slackWebhookUrl: settings.slackWebhookUrl.trim(),
    teamsWebhookUrl: settings.teamsWebhookUrl.trim(),
    notifyOnNewEvent: Boolean(settings.notifyOnNewEvent),
    notifyOnDraw: Boolean(settings.notifyOnDraw),
    notifyOnReminder: Boolean(settings.notifyOnReminder),
  };

  await prisma.auditLog.create({
    data: {
      companyId,
      actorId,
      action: "COMPANY_WEBHOOK_SETTINGS",
      entityType: "Company",
      entityId: companyId,
      metadata: {
        slackWebhookUrl: cleaned.slackWebhookUrl,
        teamsWebhookUrl: cleaned.teamsWebhookUrl,
        notifyOnNewEvent: cleaned.notifyOnNewEvent,
        notifyOnDraw: cleaned.notifyOnDraw,
        notifyOnReminder: cleaned.notifyOnReminder,
      },
      ipAddress: ipAddress ?? null,
    },
  });

  return cleaned;
}

function buildAbsoluteUrl(path?: string): string {
  const base = (process.env.NEXT_PUBLIC_APP_URL || "https://surprillo.com").replace(/\/+$/, "");
  if (!path) return base;
  return path.startsWith("http") ? path : `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

export async function sendSlackWebhook(
  url: string,
  payload: WebhookAnnouncementPayload
): Promise<{ ok: boolean; error?: string }> {
  if (!url || !isValidSlackWebhookUrl(url)) {
    return { ok: false, error: "Invalid Slack webhook URL." };
  }

  const targetUrl = buildAbsoluteUrl(payload.path);
  const fields = (payload.meta ?? []).map((item) => ({
    type: "mrkdwn",
    text: `*${item.label}*\n${item.value}`,
  }));

  const body = {
    text: `🎁 ${payload.title} — ${payload.message}`,
    blocks: [
      {
        type: "header",
        text: {
          type: "plain_text",
          text: `🎁 ${payload.title}`,
          emoji: true,
        },
      },
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: payload.message,
        },
      },
      ...(fields.length > 0 ? [{ type: "section", fields }] : []),
      {
        type: "actions",
        elements: [
          {
            type: "button",
            text: {
              type: "plain_text",
              text: payload.ctaLabel,
              emoji: true,
            },
            style: "primary",
            url: targetUrl,
          },
        ],
      },
      {
        type: "context",
        elements: [
          {
            type: "mrkdwn",
            text: "Surprillo · Zero-Knowledge Corporate Gift Exchange",
          },
        ],
      },
    ],
  };

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) {
      return { ok: false, error: `Slack HTTP ${res.status}` };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Slack request failed",
    };
  }
}

export async function sendTeamsWebhook(
  url: string,
  payload: WebhookAnnouncementPayload
): Promise<{ ok: boolean; error?: string }> {
  if (!url || !isValidTeamsWebhookUrl(url)) {
    return { ok: false, error: "Invalid Microsoft Teams webhook URL." };
  }

  const targetUrl = buildAbsoluteUrl(payload.path);
  const facts = (payload.meta ?? []).map((item) => ({
    title: item.label,
    value: item.value,
  }));

  // Adaptive Card format compatible with both Teams Workflows (Power Automate) & Office 365 Webhooks
  const body = {
    type: "message",
    attachments: [
      {
        contentType: "application/vnd.microsoft.card.adaptive",
        contentUrl: null,
        content: {
          $schema: "http://adaptivecards.io/schemas/adaptive-card.json",
          type: "AdaptiveCard",
          version: "1.4",
          body: [
            {
              type: "TextBlock",
              text: `🎁 ${payload.title}`,
              weight: "Bolder",
              size: "Large",
              wrap: true,
              color: "Accent",
            },
            {
              type: "TextBlock",
              text: payload.message,
              wrap: true,
              spacing: "Small",
            },
            ...(facts.length > 0
              ? [
                  {
                    type: "FactSet",
                    facts,
                    spacing: "Medium",
                  },
                ]
              : []),
            {
              type: "TextBlock",
              text: "Surprillo · Zero-Knowledge Corporate Gift Exchange",
              size: "Small",
              isSubtle: true,
              spacing: "Medium",
            },
          ],
          actions: [
            {
              type: "Action.OpenUrl",
              title: payload.ctaLabel,
              url: targetUrl,
            },
          ],
        },
      },
    ],
  };

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) {
      return { ok: false, error: `Teams HTTP ${res.status}` };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Teams request failed",
    };
  }
}

export async function broadcastCompanyWebhook(
  companyId: string,
  kind: "new_event" | "draw" | "reminder",
  payload: WebhookAnnouncementPayload
): Promise<void> {
  try {
    const settings = await getCompanyWebhookSettings(companyId);
    if (kind === "new_event" && !settings.notifyOnNewEvent) return;
    if (kind === "draw" && !settings.notifyOnDraw) return;
    if (kind === "reminder" && !settings.notifyOnReminder) return;

    const tasks: Array<Promise<unknown>> = [];
    if (settings.slackWebhookUrl) {
      tasks.push(sendSlackWebhook(settings.slackWebhookUrl, payload));
    }
    if (settings.teamsWebhookUrl) {
      tasks.push(sendTeamsWebhook(settings.teamsWebhookUrl, payload));
    }
    if (tasks.length > 0) {
      await Promise.allSettled(tasks);
    }
  } catch (err) {
    console.error("[Surprillo Webhook Broadcast Error]", err);
  }
}
