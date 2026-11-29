export type EmailMode = "disabled" | "mock" | "resend";

export interface EmailConfig {
  mode: EmailMode;
  apiKey: string | null;
  from: string | null;
  replyTo: string | null;
  adminRecipients: string[];
  appBaseUrl: string;
}

export interface EmailReadinessSummary {
  configuredMode: string;
  effectiveMode: EmailMode;
  hasApiKey: boolean;
  hasFromAddress: boolean;
  hasReplyTo: boolean;
  adminRecipientsCount: number;
  appBaseUrl: string;
  hasPublicDomain: boolean;
  readyForLiveDelivery: boolean;
}

function sanitizeHttpOrigin(raw?: string | null): string | null {
  const trimmed = raw?.trim();
  if (!trimmed) return null;
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
    return parsed.origin;
  } catch {
    return null;
  }
}

export type EmailEnvSource = Record<string, string | undefined>;

/**
 * Resolves the application base URL safely across local dev, staging, and production
 * without requiring a purchased domain during development.
 */
export function resolveAppBaseUrl(env: EmailEnvSource = process.env): string {
  return (
    sanitizeHttpOrigin(env.NEXT_PUBLIC_SITE_URL) ||
    sanitizeHttpOrigin(env.BETTER_AUTH_URL) ||
    sanitizeHttpOrigin(env.VERCEL_PROJECT_PRODUCTION_URL) ||
    sanitizeHttpOrigin(env.VERCEL_URL) ||
    "http://localhost:3000"
  );
}

function normalizeEmailMode(raw?: string | null): EmailMode | null {
  const value = raw?.trim().toLowerCase();
  if (value === "disabled" || value === "mock" || value === "resend") {
    return value;
  }
  return null;
}

function parseRecipientList(raw?: string | null): string[] {
  if (!raw) return [];
  return raw
    .split(/[,\s;]+/)
    .map((entry) => entry.trim().toLowerCase())
    .filter((entry) => entry.length > 3 && entry.includes("@") && !/[\r\n]/.test(entry));
}

/**
 * Reads email configuration dynamically from environment variables so providers
 * and domain identities can be plugged in later without code rewrites.
 */
export function getEmailConfig(env: EmailEnvSource = process.env): EmailConfig {
  const explicitMode = normalizeEmailMode(env.EMAIL_MODE);
  const apiKey = env.RESEND_API_KEY?.trim() || null;
  const from = env.EMAIL_FROM?.trim() || null;
  const replyTo = env.EMAIL_REPLY_TO?.trim() || null;
  const adminRecipients = parseRecipientList(env.EMAIL_ADMIN_RECIPIENTS);
  const appBaseUrl = resolveAppBaseUrl(env);

  let effectiveMode: EmailMode;
  if (explicitMode === "disabled") {
    effectiveMode = "disabled";
  } else if (explicitMode === "mock") {
    effectiveMode = "mock";
  } else if (env.NODE_ENV === "test" && explicitMode !== "resend") {
    effectiveMode = apiKey && from ? "mock" : "disabled";
  } else if (apiKey && from) {
    effectiveMode = "resend";
  } else {
    effectiveMode = "disabled";
  }

  return {
    mode: effectiveMode,
    apiKey,
    from,
    replyTo,
    adminRecipients,
    appBaseUrl,
  };
}

/**
 * Non-secret operational status helper for diagnostics or future admin settings views.
 */
export function getEmailReadinessSummary(env: EmailEnvSource = process.env): EmailReadinessSummary {
  const config = getEmailConfig(env);
  const isLocalhost = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(config.appBaseUrl);

  return {
    configuredMode: env.EMAIL_MODE?.trim().toLowerCase() || "auto",
    effectiveMode: config.mode,
    hasApiKey: Boolean(config.apiKey),
    hasFromAddress: Boolean(config.from),
    hasReplyTo: Boolean(config.replyTo),
    adminRecipientsCount: config.adminRecipients.length,
    appBaseUrl: config.appBaseUrl,
    hasPublicDomain: !isLocalhost,
    readyForLiveDelivery: config.mode === "resend" && Boolean(config.apiKey && config.from && !isLocalhost),
  };
}
