export interface RenderedEmailTemplate {
  subject: string;
  html: string;
  text: string;
}

/**
 * Escapes untrusted dynamic values before interpolating into HTML email markup.
 */
export function escapeHtml(input: string): string {
  return input
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function sanitizeCtaHref(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
  } catch {
    // Fall through to safe anchor
  }
  return "#";
}

function wrapKafaaEmailLayout(params: {
  titleAr: string;
  subtitleAr: string;
  bodyHtml: string;
  appBaseUrl: string;
  footerNoteAr: string;
}): string {
  const safeBase = sanitizeCtaHref(params.appBaseUrl);
  const currentYear = new Date().getUTCFullYear();

  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(params.titleAr)}</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f7f8;font-family:Tahoma,Arial,sans-serif;color:#0f172a;direction:rtl;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f4f7f8;padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:580px;background-color:#ffffff;border-radius:18px;overflow:hidden;border:1px solid #e2e8f0;box-shadow:0 8px 24px rgba(10,44,61,0.06);">
          <tr>
            <td style="background:linear-gradient(135deg,#0a2c3d 0%,#207281 100%);padding:24px 28px;color:#ffffff;text-align:right;">
              <div style="font-size:12px;letter-spacing:0.5px;opacity:0.85;margin-bottom:6px;">منصة كفاءة للإستقدام • Kafaa Recruitment</div>
              <h1 style="margin:0;font-size:20px;line-height:1.4;font-weight:bold;color:#ffffff;">${escapeHtml(params.titleAr)}</h1>
              <p style="margin:6px 0 0;font-size:13px;line-height:1.5;color:#d9f2f5;">${escapeHtml(params.subtitleAr)}</p>
            </td>
          </tr>
          <tr>
            <td style="padding:28px;font-size:14px;line-height:1.8;color:#1e293b;text-align:right;">
              ${params.bodyHtml}
            </td>
          </tr>
          <tr>
            <td style="background-color:#f8fafc;border-top:1px solid #e2e8f0;padding:18px 28px;font-size:12px;line-height:1.7;color:#64748b;text-align:right;">
              <div>${escapeHtml(params.footerNoteAr)}</div>
              <div style="margin-top:6px;">
                شركة كفاءة للإستقدام — عنيزة، القصيم •
                <a href="${escapeHtml(safeBase)}" style="color:#207281;text-decoration:none;font-weight:bold;">الموقع الإلكتروني</a>
                • © ${currentYear}
              </div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function buildPasswordResetEmailTemplate(params: {
  recipientName: string;
  resetUrl: string;
  expiresInMinutes: number;
  appBaseUrl: string;
}): RenderedEmailTemplate {
  const safeName = params.recipientName.trim() || "مستخدم كفاءة";
  const safeUrl = sanitizeCtaHref(params.resetUrl);
  const ttl = Math.max(1, Math.floor(params.expiresInMinutes));

  const bodyHtml = `
    <p style="margin:0 0 14px;">مرحباً <strong>${escapeHtml(safeName)}</strong>،</p>
    <p style="margin:0 0 18px;">
      تم استلام طلب لإعادة تعيين كلمة المرور الخاصة بحسابك في لوحة تحكم منصة <strong>كفاءة للإستقدام</strong>.
      يرجى النقر على الزر التالي لتعيين كلمة مرور جديدة خلال <strong>${ttl} دقيقة</strong>:
    </p>
    <div style="text-align:center;margin:26px 0;">
      <a href="${escapeHtml(safeUrl)}" style="display:inline-block;background-color:#207281;color:#ffffff;text-decoration:none;font-weight:bold;font-size:14px;padding:13px 28px;border-radius:12px;">
        إعادة تعيين كلمة المرور
      </a>
    </div>
    <div style="background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:14px;margin:0 0 18px;">
      <div style="font-size:12px;color:#475569;margin-bottom:6px;">إذا لم يعمل الزر، انسخ الرابط التالي والصقه في المتصفح:</div>
      <div style="font-size:12px;color:#0f172a;word-break:break-all;direction:ltr;text-align:left;font-family:monospace;">${escapeHtml(safeUrl)}</div>
    </div>
    <p style="margin:0;font-size:13px;color:#64748b;">
      تنبيه أمني: هذا الرابط صالح لمرة واحدة فقط وينتهي تلقائياً بعد ${ttl} دقيقة. إذا لم تطلب إعادة تعيين كلمة المرور، يمكنك تجاهل هذه الرسالة بأمان ولن يطرأ أي تغيير على حسابك.
    </p>
  `;

  const html = wrapKafaaEmailLayout({
    titleAr: "استعادة كلمة المرور",
    subtitleAr: `رابط آمن صالح لمدة ${ttl} دقيقة وللمرة الواحدة فقط`,
    bodyHtml,
    appBaseUrl: params.appBaseUrl,
    footerNoteAr: "رسالة أمنية آلية من نظام إدارة حسابات كفاءة.",
  });

  const text = [
    `مرحباً ${safeName}،`,
    "",
    `تم استلام طلب لاستعادة كلمة المرور الخاصة بحسابك في منصة كفاءة للإستقدام.`,
    `استخدم الرابط التالي خلال ${ttl} دقيقة (صالح لمرة واحدة فقط):`,
    safeUrl,
    "",
    "إذا لم تطلب ذلك، يمكنك تجاهل هذه الرسالة بأمان.",
  ].join("\n");

  return {
    subject: "استعادة كلمة المرور - منصة كفاءة للإستقدام",
    html,
    text,
  };
}

export function buildBookingNotificationEmailTemplate(params: {
  trackingCode: string;
  clientName: string;
  workerName: string;
  referenceCode: string;
  reservedUntilIso: string;
  adminBookingsUrl: string;
  appBaseUrl: string;
}): RenderedEmailTemplate {
  const safeAdminUrl = sanitizeCtaHref(params.adminBookingsUrl);
  const bodyHtml = `
    <p style="margin:0 0 14px;">تم تسجيل طلب حجز جديد على المنصة وحجز السيرة الذاتية مؤقتاً لمدة <strong>24 ساعة</strong>:</p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="8" style="background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;margin-bottom:20px;font-size:13px;">
      <tr><td style="color:#64748b;width:140px;">رمز التتبع:</td><td style="font-weight:bold;direction:ltr;text-align:right;font-family:monospace;">${escapeHtml(params.trackingCode)}</td></tr>
      <tr><td style="color:#64748b;">اسم العميل:</td><td style="font-weight:bold;">${escapeHtml(params.clientName)}</td></tr>
      <tr><td style="color:#64748b;">العاملة المختارة:</td><td style="font-weight:bold;">${escapeHtml(params.workerName)} (${escapeHtml(params.referenceCode)})</td></tr>
      <tr><td style="color:#64748b;">ينتهي الحجز المؤقت:</td><td style="direction:ltr;text-align:right;font-family:monospace;">${escapeHtml(params.reservedUntilIso)}</td></tr>
    </table>
    <div style="text-align:center;">
      <a href="${escapeHtml(safeAdminUrl)}" style="display:inline-block;background-color:#0a2c3d;color:#ffffff;text-decoration:none;font-weight:bold;font-size:14px;padding:12px 24px;border-radius:12px;">
        مراجعة الحجز في لوحة التحكم
      </a>
    </div>
  `;

  const html = wrapKafaaEmailLayout({
    titleAr: "إشعار حجز جديد",
    subtitleAr: `طلب رقم ${params.trackingCode}`,
    bodyHtml,
    appBaseUrl: params.appBaseUrl,
    footerNoteAr: "إشعار داخلي آلي لفريق المبيعات والمتابعة.",
  });

  const text = [
    `إشعار حجز جديد — ${params.trackingCode}`,
    `العميل: ${params.clientName}`,
    `العاملة: ${params.workerName} (${params.referenceCode})`,
    `نهاية مهلة الحجز المؤقت (24 ساعة): ${params.reservedUntilIso}`,
    `رابط المتابعة: ${safeAdminUrl}`,
  ].join("\n");

  return {
    subject: `حجز جديد (${params.trackingCode}) - منصة كفاءة للإستقدام`,
    html,
    text,
  };
}

export function buildDomainVerificationTestEmailTemplate(appBaseUrl: string): RenderedEmailTemplate {
  const safeBase = sanitizeCtaHref(appBaseUrl);
  const bodyHtml = `
    <p style="margin:0 0 14px;">هذه رسالة تحقق تجريبية للتأكد من جاهزية إعدادات البريد الإلكتروني عبر <strong>Resend</strong> وربط النطاق بنجاح.</p>
    <p style="margin:0;color:#475569;font-size:13px;">النطاق النشط: <span style="direction:ltr;font-family:monospace;">${escapeHtml(safeBase)}</span></p>
  `;

  return {
    subject: "اختبار تفعيل البريد الإلكتروني - منصة كفاءة للإستقدام",
    html: wrapKafaaEmailLayout({
      titleAr: "تفعيل البريد الإلكتروني بنجاح",
      subtitleAr: "جاهز لإرسال رسائل استعادة كلمة المرور والتنبيهات",
      bodyHtml,
      appBaseUrl: safeBase,
      footerNoteAr: "رسالة اختبار إعدادات البريد عبر Resend.",
    }),
    text: `تم التحقق من إعدادات البريد الإلكتروني لمنصة كفاءة عبر Resend على النطاق: ${safeBase}`,
  };
}
