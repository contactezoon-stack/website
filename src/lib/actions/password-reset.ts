"use server";

import { eq, and } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getCurrentSession } from "@/lib/auth/session";
import { hasModuleCapability } from "@/lib/auth/roles";
import { recordSystemAudit } from "@/lib/audit";
import { enforceRateLimit } from "@/lib/security/rate-limit";
import { resolveAppBaseUrl } from "@/lib/email/config";
import { sendTransactionalEmail } from "@/lib/email/resend";
import { buildPasswordResetEmailTemplate } from "@/lib/email/templates";
import {
  consumePasswordResetToken,
  issuePasswordResetToken,
  PASSWORD_RESET_TTL_MINUTES,
} from "@/lib/functional/password-reset";

const BASIC_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function requestPasswordResetAction(rawEmail: string): Promise<{
  success: boolean;
  message: string;
  error?: string;
}> {
  const email = (rawEmail || "").trim().toLowerCase();
  if (!email || email.length > 254 || /[\r\n]/.test(email) || !BASIC_EMAIL_REGEX.test(email)) {
    return { success: false, message: "", error: "يرجى إدخال بريد إلكتروني صحيح" };
  }

  const ipRl = await enforceRateLimit({
    namespace: "password_reset_req_ip",
    limit: 20,
    windowMs: 15 * 60 * 1000,
  });
  if (!ipRl.allowed) {
    return {
      success: false,
      message: "",
      error: `تم تجاوز الحد المسموح. يرجى المحاولة بعد ${ipRl.retryAfterSec} ثانية.`,
    };
  }

  const rl = await enforceRateLimit({
    namespace: "password_reset_req",
    perIdentity: true,
    identifier: email,
    limit: 5,
    windowMs: 15 * 60 * 1000,
  });

  if (!rl.allowed) {
    return {
      success: false,
      message: "",
      error: `تم تجاوز الحد المسموح. يرجى المحاولة بعد ${rl.retryAfterSec} ثانية.`,
    };
  }

  const genericMessage =
    "إذا كان البريد الإلكتروني مسجلاً ومفعلاً في النظام، فسيتم إرسال رابط استعادة آمن صالح لمدة 30 دقيقة. في حال تعذر وصول البريد، تواصل مع مدير النظام لتوليد رابط استعادة مباشر.";

  try {
    const [target] = await db
      .select({ id: users.id, email: users.email, name: users.name, isActive: users.isActive })
      .from(users)
      .where(and(eq(users.email, email), eq(users.isActive, true)))
      .limit(1);

    if (!target) {
      return { success: true, message: genericMessage };
    }

    const { rawToken } = await issuePasswordResetToken(db, target.id);
    await recordSystemAudit({
      userId: target.id,
      action: "PASSWORD_RESET_REQUESTED",
      entityType: "user",
      entityId: target.id,
    });

    const appBaseUrl = resolveAppBaseUrl();
    const resetUrl = `${appBaseUrl}/admin/reset-password?token=${encodeURIComponent(rawToken)}`;
    const template = buildPasswordResetEmailTemplate({
      recipientName: target.name,
      resetUrl,
      expiresInMinutes: PASSWORD_RESET_TTL_MINUTES,
      appBaseUrl,
    });

    const dispatchResult = await sendTransactionalEmail({
      to: target.email,
      subject: template.subject,
      html: template.html,
      text: template.text,
      tags: [{ name: "category", value: "password_reset" }],
    });

    if (!dispatchResult.ok && !dispatchResult.skipped) {
      console.warn("Transactional email dispatch failed:", dispatchResult.reason, dispatchResult.error);
    }

    return { success: true, message: genericMessage };
  } catch (error) {
    console.error("requestPasswordResetAction error:", error);
    return { success: true, message: genericMessage };
  }
}

export async function generateAdminPasswordResetLinkAction(targetUserId: string): Promise<{
  success: boolean;
  resetPath?: string;
  expiresInMinutes?: number;
  error?: string;
}> {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "admin" || !hasModuleCapability(session, "users", "canEdit")) {
      return { success: false, error: "غير مصرح لك بتوليد روابط استعادة كلمة المرور" };
    }

    const [target] = await db
      .select({ id: users.id, isActive: users.isActive })
      .from(users)
      .where(eq(users.id, targetUserId))
      .limit(1);

    if (!target || !target.isActive) {
      return { success: false, error: "المستخدم غير موجود أو معطّل" };
    }

    const { rawToken } = await issuePasswordResetToken(db, target.id);
    await recordSystemAudit({
      userId: session.id,
      action: "ADMIN_PASSWORD_RESET_LINK",
      entityType: "user",
      entityId: target.id,
    });

    return {
      success: true,
      resetPath: `/admin/reset-password?token=${encodeURIComponent(rawToken)}`,
      expiresInMinutes: PASSWORD_RESET_TTL_MINUTES,
    };
  } catch (error) {
    console.error("generateAdminPasswordResetLinkAction error:", error);
    return { success: false, error: "تعذر إنشاء رابط استعادة كلمة المرور" };
  }
}

export async function confirmPasswordResetAction(input: {
  token: string;
  newPassword: string;
  confirmPassword: string;
}): Promise<{ success: boolean; error?: string }> {
  try {
    const rl = await enforceRateLimit({
      namespace: "password_reset_confirm",
      limit: 10,
      windowMs: 15 * 60 * 1000,
    });
    if (!rl.allowed) {
      return {
        success: false,
        error: `تم تجاوز عدد المحاولات المسموح. يرجى المحاولة بعد ${rl.retryAfterSec} ثانية.`,
      };
    }

    if (!input.newPassword || input.newPassword !== input.confirmPassword) {
      return { success: false, error: "كلمتا المرور غير متطابقتين" };
    }

    const result = await consumePasswordResetToken(db, input.token || "", input.newPassword);
    if (!result.success) {
      return { success: false, error: result.error };
    }

    return { success: true };
  } catch (error) {
    console.error("confirmPasswordResetAction error:", error);
    return { success: false, error: "تعذر إتمام إعادة تعيين كلمة المرور" };
  }
}
