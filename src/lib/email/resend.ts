import { getEmailConfig, type EmailConfig, type EmailMode } from "./config";

export interface TransactionalEmailPayload {
  to: string | string[];
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
  tags?: Array<{ name: string; value: string }>;
}

export interface EmailDispatchResult {
  ok: boolean;
  provider: EmailMode;
  skipped: boolean;
  messageId?: string;
  statusCode?: number;
  reason?: string;
  error?: string;
  payloadPreview?: {
    from: string;
    to: string[];
    subject: string;
  };
}

export type FetchLike = (input: string | URL | Request, init?: RequestInit) => Promise<Response>;

export interface SendTransactionalEmailOptions {
  config?: EmailConfig;
  fetchImpl?: FetchLike;
  timeoutMs?: number;
}

const RESEND_ENDPOINT = "https://api.resend.com/emails";

function normalizeRecipients(to: string | string[]): string[] {
  const list = Array.isArray(to) ? to : [to];
  return list
    .map((item) => item.trim())
    .filter((item) => item.length > 3 && item.includes("@") && !/[\r\n]/.test(item));
}

function sanitizeHeaderValue(value: string): string {
  return value.replaceAll(/[\r\n]+/g, " ").trim();
}

/**
 * Sends a transactional email through Resend when configured, or cleanly handles
 * disabled/mock modes without requiring a live domain or throwing in local dev.
 */
export async function sendTransactionalEmail(
  payload: TransactionalEmailPayload,
  options: SendTransactionalEmailOptions = {},
): Promise<EmailDispatchResult> {
  const config = options.config ?? getEmailConfig();
  const recipients = normalizeRecipients(payload.to);

  if (!recipients.length) {
    return {
      ok: false,
      provider: config.mode,
      skipped: true,
      reason: "invalid_recipients",
      error: "No valid recipient email addresses provided",
    };
  }

  if (config.mode === "disabled") {
    return {
      ok: false,
      provider: "disabled",
      skipped: true,
      reason: config.apiKey && config.from ? "email_disabled" : "email_not_configured",
    };
  }

  const fromHeader = sanitizeHeaderValue(config.from || "Kafaa <no-reply@localhost.localdomain>");
  const subjectHeader = sanitizeHeaderValue(payload.subject);
  const replyToHeader = payload.replyTo?.trim() || config.replyTo || undefined;

  if (config.mode === "mock") {
    return {
      ok: true,
      provider: "mock",
      skipped: false,
      messageId: `mock_${Date.now()}`,
      payloadPreview: {
        from: fromHeader,
        to: recipients,
        subject: subjectHeader,
      },
    };
  }

  if (!config.apiKey || !config.from) {
    return {
      ok: false,
      provider: "resend",
      skipped: true,
      reason: "missing_resend_credentials",
    };
  }

  const fetchFn: FetchLike = options.fetchImpl ?? fetch;
  const timeoutMs = options.timeoutMs ?? 10_000;

  try {
    const response = await fetchFn(RESEND_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromHeader,
        to: recipients,
        subject: subjectHeader,
        html: payload.html,
        text: payload.text,
        ...(replyToHeader ? { reply_to: sanitizeHeaderValue(replyToHeader) } : {}),
        ...(payload.tags?.length ? { tags: payload.tags } : {}),
      }),
      signal: AbortSignal.timeout(timeoutMs),
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => "");
      return {
        ok: false,
        provider: "resend",
        skipped: false,
        statusCode: response.status,
        reason: "resend_http_error",
        error: errorText.slice(0, 300) || `HTTP ${response.status}`,
      };
    }

    const body = (await response.json().catch(() => ({}))) as { id?: unknown };
    return {
      ok: true,
      provider: "resend",
      skipped: false,
      statusCode: response.status,
      messageId: typeof body.id === "string" ? body.id : undefined,
    };
  } catch (error) {
    return {
      ok: false,
      provider: "resend",
      skipped: false,
      reason: "resend_network_error",
      error: error instanceof Error ? error.message : "Unknown network error",
    };
  }
}
