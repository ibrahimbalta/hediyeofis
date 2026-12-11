import { describe, expect, it } from "vitest";
import { isValidSlackWebhookUrl, isValidTeamsWebhookUrl } from "@/lib/webhooks";

describe("Slack & Microsoft Teams Webhook URL SSRF Validation", () => {
  it("accepts valid Slack incoming webhook URLs and empty strings", () => {
    expect(isValidSlackWebhookUrl("")).toBe(true);
    expect(
      isValidSlackWebhookUrl("https://hooks.slack.com/services/T00000000/B00000000/XXXXXXXXXXXX")
    ).toBe(true);
    expect(
      isValidSlackWebhookUrl("https://hooks.slack-gov.com/services/T00000000/B00000000/XXXXXXXX")
    ).toBe(true);
  });

  it("rejects non-HTTPS, internal, or non-Slack URLs", () => {
    expect(isValidSlackWebhookUrl("http://hooks.slack.com/services/T/B/X")).toBe(false);
    expect(isValidSlackWebhookUrl("https://127.0.0.1/services/T/B/X")).toBe(false);
    expect(isValidSlackWebhookUrl("https://evil.com/hooks.slack.com/services/T/B/X")).toBe(false);
    expect(isValidSlackWebhookUrl("https://hooks.slack.com/other")).toBe(false);
  });

  it("accepts valid Microsoft Teams webhook & Power Automate workflow URLs", () => {
    expect(isValidTeamsWebhookUrl("")).toBe(true);
    expect(
      isValidTeamsWebhookUrl("https://novatech.webhook.office.com/webhookb2/abc-123/IncomingWebhook/def")
    ).toBe(true);
    expect(
      isValidTeamsWebhookUrl("https://prod-12.westeurope.logic.azure.com/workflows/abc/triggers/manual/paths/invoke")
    ).toBe(true);
    expect(
      isValidTeamsWebhookUrl("https://default123.environment.api.powerplatform.com/powerautomate/automations/direct/workflows/1")
    ).toBe(true);
  });

  it("rejects non-HTTPS or arbitrary hosts for Teams", () => {
    expect(isValidTeamsWebhookUrl("http://acme.webhook.office.com/webhookb2/1")).toBe(false);
    expect(isValidTeamsWebhookUrl("https://localhost:8000/webhook")).toBe(false);
    expect(isValidTeamsWebhookUrl("https://example.com/webhook.office.com")).toBe(false);
  });
});
