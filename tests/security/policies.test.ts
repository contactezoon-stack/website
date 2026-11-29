import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { canManageInternalModule, canReadWorkerPrivateData, getDefaultPermissionsForRole, hasModuleCapability, type SessionUser } from "../../src/lib/auth/roles";
import { hashPassword, isStrongPassword, verifyPassword } from "../../src/lib/auth/password";
import { signSessionPayload, verifySessionToken } from "../../src/lib/auth/cookie-sign";
import { BOOKABLE_WORKER_STATUS, isPublicWorker } from "../../src/lib/workers/visibility";
import { canReadWorkerMedia, canUploadMedia, isLegacySensitiveMediaPath, safeWorkerPublicMediaUrl } from "../../src/lib/security/worker-media-access";
import { BodySizeError, readBoundedBody, validateMedia } from "../../src/lib/security/media-policy";
import { getLocalPublicAsset, getPublicAssetKey } from "../../src/lib/security/public-asset";
import { buildContentSecurityPolicy } from "../../src/lib/security/csp";
import { mayTrackAds, validPixelId } from "../../src/lib/tracking/consent";
import { selectAuditFields } from "../../src/lib/security/audit-fields";
import { csvCell } from "../../src/lib/security/csv";
import { isSameOriginRequest } from "../../src/lib/security/request-origin";
import { validateCronAuthorization } from "../../src/lib/security/cron-auth";
import { getEmailConfig, getEmailReadinessSummary, resolveAppBaseUrl } from "../../src/lib/email/config";
import { sendTransactionalEmail } from "../../src/lib/email/resend";
import {
  buildBookingNotificationEmailTemplate,
  buildDomainVerificationTestEmailTemplate,
  buildPasswordResetEmailTemplate,
} from "../../src/lib/email/templates";
import { signUploadTicket, verifyUploadTicket } from "../../src/lib/security/upload-ticket";
import {
  DIRECT_UPLOAD_PROXY_THRESHOLD_BYTES,
  matchesMagicBytesParts,
  validateDeclaredUpload,
} from "../../src/lib/security/media-policy";
import { buildSafePdfDocumentOptions } from "../../src/lib/pdf/client-extractor";
import { validateUserContactFields } from "../../src/lib/validations/user-contact";
import { verifyContractOwnerFactor } from "../../src/lib/functional/track-mapper";

const operator = { id: "staff", name: "Test", email: "staff@example.test", role: "employee" } satisfies SessionUser;
const administrator = { ...operator, id: "admin", role: "admin" } satisfies SessionUser;
const agency = { ...operator, id: "agency", role: "external_agency", agencyId: "office-a" } satisfies SessionUser;
const client = { ...operator, id: "client", role: "client" } satisfies SessionUser;

test("a read-only employee cannot change, restore, or export contracts", () => {
  const permissions = getDefaultPermissionsForRole("employee");
  permissions.operations = { allowed: true, canView: true };
  const viewer = { ...operator, permissions };
  assert.equal(canManageInternalModule(viewer, "operations", "canView"), true);
  for (const capability of ["canEdit", "canCreate", "canDelete", "canExport"] as const) {
    assert.equal(canManageInternalModule(viewer, "operations", capability), false);
    assert.equal(canManageInternalModule(agency, "operations", capability), false);
  }
  assert.equal(canManageInternalModule(agency, "operations", "canView"), false);
  assert.equal(canManageInternalModule(null, "operations", "canView"), false);
  assert.equal(canManageInternalModule(administrator, "operations", "canEdit"), true);
  assert.equal(hasModuleCapability(operator, "bookings", "canEdit"), true);
  assert.equal(hasModuleCapability(client, "bookings", "canEdit"), false);
});

test("agencies are bounded by their role and the owning office", () => {
  const customAgency = { ...agency, permissions: getDefaultPermissionsForRole("admin") };
  assert.equal(hasModuleCapability(customAgency, "operations", "canExport"), false);
  assert.equal(hasModuleCapability(customAgency, "users", "canCreate"), false);
  assert.equal(hasModuleCapability({ ...agency, agencyId: null }, "workers", "canView"), false);
  assert.equal(canReadWorkerPrivateData(agency, "office-a"), true);
  assert.equal(canReadWorkerPrivateData(agency, "office-b"), false);
  assert.equal(canReadWorkerPrivateData(null, "office-a"), false);
});

test("passwords use fresh salts and legacy plaintext is rejected", () => {
  const fixture = randomBytes(20).toString("hex");
  const hashed = hashPassword(fixture);
  assert.equal(isStrongPassword(fixture), true);
  assert.equal(isStrongPassword("short"), false);
  assert.ok(hashPassword(fixture) !== hashed);
  assert.equal(verifyPassword(fixture, hashed), true);
  assert.equal(verifyPassword(fixture + "!", hashed), false);
  assert.equal(verifyPassword(fixture, fixture), false);
});

test("only a configured strong session secret accepts signed, unexpired sessions", async () => {
  const old = process.env.SESSION_SECRET;
  try {
    delete process.env.SESSION_SECRET;
    await assert.rejects(signSessionPayload({ sid: "id", token: "token", id: "actor", role: "employee", exp: 0 }));
    process.env.SESSION_SECRET = randomBytes(32).toString("hex");
    const session = { sid: "id", token: "token", id: "actor", role: "employee", exp: Date.now() + 5000 } as const;
    assert.equal((await verifySessionToken(await signSessionPayload(session)))?.id, "actor");
    assert.equal(await verifySessionToken(await signSessionPayload({ ...session, exp: 1 })), null);
    assert.equal(await verifySessionToken(null), null);
  } finally {
    if (old === undefined) delete process.env.SESSION_SECRET;
    else process.env.SESSION_SECRET = old;
  }
});

test("worker publication and media permissions distinguish documents, portraits and pending uploads", () => {
  const publishedAt = new Date();
  const worker = { agencyId: "office-a", status: BOOKABLE_WORKER_STATUS, publishedAt };
  const document = { ownerId: agency.id, category: "contract-docs" };
  const portrait = { ...document, category: "personal-photos" };
  assert.equal(isPublicWorker("approved_ready", publishedAt), false);
  assert.equal(isPublicWorker("pending_admin_review", publishedAt), false);
  assert.equal(isPublicWorker("contracted", null), false);
  assert.equal(isPublicWorker("reserved", publishedAt), true);
  assert.equal(canReadWorkerMedia(null, document, worker), false);
  assert.equal(canReadWorkerMedia(null, { ...document, category: "passport-scans" }, worker), false);
  assert.equal(canReadWorkerMedia(agency, document, worker), true);
  assert.equal(canReadWorkerMedia({ ...agency, agencyId: "office-b" }, document, worker), false);
  assert.equal(canReadWorkerMedia(null, portrait, worker), true);
  assert.equal(canReadWorkerMedia(null, portrait, { ...worker, status: "pending_admin_review" }), false);
  assert.equal(canReadWorkerMedia(null, portrait, undefined), false);
  assert.equal(canReadWorkerMedia(agency, portrait, undefined), true);
  assert.equal(canUploadMedia(agency, "passport-scans"), true);
  assert.equal(canUploadMedia(agency, "brand-fonts"), false);
  assert.equal(canUploadMedia(administrator, "brand-fonts"), true);
  assert.equal(canUploadMedia(client, "contract-docs"), false);
  assert.equal(isLegacySensitiveMediaPath("/uploads/contract-docs/fixture.pdf"), true);
  assert.equal(safeWorkerPublicMediaUrl("https://assets.example.test/passport-scans/photo.jpg"), "");
});

test("upload checks the actual file signature, category and stream length", async () => {
  const png = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), Buffer.alloc(20)]);
  assert.equal(validateMedia("hero-banners", "image.png", "image/png", png)?.contentType, "image/png");
  assert.equal(validateMedia("worker-videos", "image.png", "image/png", png), null);
  assert.equal(validateMedia("passport-scans", "image.png", "text/plain", png), null);
  assert.equal(validateMedia("passport-scans", "image.png", "image/png", Buffer.from("not an image")), null);
  const body = new Response(new Uint8Array(12)).body;
  await assert.rejects(readBoundedBody(body, 10, null), BodySizeError);
  await assert.rejects(readBoundedBody(null, 10, "12"), BodySizeError);
  assert.equal((await readBoundedBody(new Response("ok").body, 10, null)).length, 2);
});

test("image proxy resolves only known asset keys without asking a caller-selected host", () => {
  const host = "https://assets.example.test/store";
  assert.equal(getPublicAssetKey(host + "/hero-banners/fixture.png", host), "hero-banners/fixture.png");
  assert.equal(getPublicAssetKey(host + "/contract-docs/fixture.png", host), null);
  assert.equal(getPublicAssetKey("https://different.example.test/store/hero-banners/fixture.png", host), null);
  assert.equal(getLocalPublicAsset("/api/local-media/hero-banners/fixture.png"), "uploads/hero-banners/fixture.png");
  assert.equal(getLocalPublicAsset("/uploads/contract-docs/fixture.png"), null);
});

test("CSP, consent and write origins are enforced independently", () => {
  const admin = buildContentSecurityPolicy("nonce-for-test", true);
  const site = buildContentSecurityPolicy("another-nonce", false);
  assert.match(admin, /script-src [^;]*'nonce-nonce-for-test'/);
  assert.doesNotMatch(admin, /googletagmanager|facebook|unsafe-eval/);
  assert.match(site, /object-src 'none'/);
  const granted = "kafaa_ad_consent_v1=granted";
  assert.equal(mayTrackAds("/", "", false), false);
  assert.equal(mayTrackAds("/", "kafaa_ad_consent_v1=denied"), false);
  assert.equal(mayTrackAds("/", granted), true);
  assert.equal(mayTrackAds("/", granted, true), false);
  assert.equal(mayTrackAds("/admin/operations", granted), false);
  assert.equal(validPixelId("G-EXAMPLE-42"), "G-EXAMPLE-42");
  assert.equal(validPixelId("invalid tag"), null);
  assert.equal(isSameOriginRequest(new Request("https://stage.example.test/api/upload", { headers: { Origin: "https://stage.example.test" } })), true);
  assert.equal(isSameOriginRequest(new Request("https://stage.example.test/api/upload", { headers: { Origin: "https://other.example.test" } })), false);
});

test("audit data is allowlisted and spreadsheet cells retain their boundaries", () => {
  assert.deepEqual(selectAuditFields({ role: "employee", isArchived: true, password: "fixture", email: "name@example.test", client: "Test" }),
    { role: "employee", isArchived: true });
  assert.deepEqual(selectAuditFields({ role: "free form", records: 4 }), { records: 4 });
  assert.equal(csvCell('one,"two"'), '"one,""two"""');
  assert.equal(csvCell("=1"), "\"'=1\"");
});

test("registered source boundaries and the sensitive-file guard stay in place", async () => {
  const [workers, agencyActions, publicLayout, adminLayout, ignore, dependencies] = await Promise.all([
    readFile("src/lib/actions/workers.ts", "utf8"),
    readFile("src/lib/actions/agencies-admin.ts", "utf8"),
    readFile("src/app/(site)/layout.tsx", "utf8"),
    readFile("src/app/admin/layout.tsx", "utf8"),
    readFile(".gitignore", "utf8"),
    readFile("package.json", "utf8"),
  ]);
  assert.doesNotMatch(workers, /ensureUserExistsInDb/);
  assert.match(workers, /whereConditions.push\(eq\(workerCvs.agencyId, session.agencyId\)\)/);
  assert.doesNotMatch(agencyActions, /savedPassword|password:\s*cleanPassword/);
  assert.match(publicLayout, /SiteDocument tracking/);
  assert.doesNotMatch(adminLayout, /<SiteDocument\s+tracking/);
  assert.match(ignore, /\/debug-last-uploaded\.pdf/);
  assert.equal(Object.hasOwn(JSON.parse(dependencies).dependencies, "better-auth"), false);
});

test("cron bearer secret verification enforces minimum length and handles multi-byte inputs safely", () => {
  const validSecret = "cron-secret-kafaa-2026-strong";
  assert.equal(validateCronAuthorization(`Bearer ${validSecret}`, validSecret), true);
  assert.equal(validateCronAuthorization(`bearer   ${validSecret}  `, validSecret), true);
  assert.equal(validateCronAuthorization(`Bearer ${validSecret}`, "short-secret"), false);
  assert.equal(validateCronAuthorization(null, validSecret), false);
  assert.equal(validateCronAuthorization(`Basic ${validSecret}`, validSecret), false);
  // 29 multi-byte chars match string length 29 but differ in UTF-8 byte length: must return false cleanly
  const multibyteToken = "ك".repeat(validSecret.length);
  assert.equal(multibyteToken.length, validSecret.length);
  assert.equal(validateCronAuthorization(`Bearer ${multibyteToken}`, validSecret), false);
});

test("email config, origin resolution, XSS-safe templates, and mocked Resend dispatch work without a domain", async () => {
  assert.equal(resolveAppBaseUrl({}), "http://localhost:3000");
  assert.equal(resolveAppBaseUrl({ BETTER_AUTH_URL: "http://localhost:3000/" }), "http://localhost:3000");
  assert.equal(resolveAppBaseUrl({ VERCEL_URL: "kafaa-preview.vercel.app" }), "https://kafaa-preview.vercel.app");
  assert.equal(
    resolveAppBaseUrl({ NEXT_PUBLIC_SITE_URL: "javascript:alert(1)", BETTER_AUTH_URL: "https://kfr.sa/path" }),
    "https://kfr.sa",
  );

  const disabledSummary = getEmailReadinessSummary({});
  assert.equal(disabledSummary.effectiveMode, "disabled");
  assert.equal(disabledSummary.readyForLiveDelivery, false);

  const tpl = buildPasswordResetEmailTemplate({
    recipientName: '<script>alert("xss")</script>',
    resetUrl: "http://localhost:3000/admin/reset-password?token=abc_123",
    expiresInMinutes: 30,
    appBaseUrl: "http://localhost:3000",
  });
  assert.doesNotMatch(tpl.html, /<script>/);
  assert.match(tpl.html, /&lt;script&gt;/);
  assert.match(tpl.html, /http:\/\/localhost:3000\/admin\/reset-password\?token=abc_123/);
  assert.match(tpl.text, /30 دقيقة/);

  const bookingTpl = buildBookingNotificationEmailTemplate({
    trackingCode: "KFR-999",
    clientName: "عميل <b>اختبار</b>",
    workerName: "TEST WORKER",
    referenceCode: "PH-001",
    reservedUntilIso: "2026-11-30T12:00:00.000Z",
    adminBookingsUrl: "http://localhost:3000/admin/bookings",
    appBaseUrl: "http://localhost:3000",
  });
  assert.doesNotMatch(bookingTpl.html, /<b>اختبار<\/b>/);
  assert.match(buildDomainVerificationTestEmailTemplate("https://kfr.sa").html, /https:\/\/kfr\.sa/);

  let fetchCalls = 0;
  const skipped = await sendTransactionalEmail(
    { to: "staff@example.test", subject: tpl.subject, html: tpl.html, text: tpl.text },
    {
      config: getEmailConfig({}),
      fetchImpl: async () => {
        fetchCalls += 1;
        return new Response("{}", { status: 200 });
      },
    },
  );
  assert.equal(skipped.skipped, true);
  assert.equal(skipped.provider, "disabled");
  assert.equal(fetchCalls, 0);

  const mocked = await sendTransactionalEmail(
    { to: "staff@example.test", subject: tpl.subject, html: tpl.html, text: tpl.text },
    {
      config: getEmailConfig({ EMAIL_MODE: "mock", EMAIL_FROM: "Kafaa <no-reply@example.test>" }),
      fetchImpl: async () => {
        fetchCalls += 1;
        return new Response("{}", { status: 200 });
      },
    },
  );
  assert.equal(mocked.ok, true);
  assert.equal(mocked.provider, "mock");
  assert.equal(fetchCalls, 0);

  let capturedAuth = "";
  let capturedBody: Record<string, unknown> = {};
  const resendOk = await sendTransactionalEmail(
    { to: "staff@example.test", subject: tpl.subject, html: tpl.html, text: tpl.text },
    {
      config: getEmailConfig({
        EMAIL_MODE: "resend",
        RESEND_API_KEY: "re_test_mock_key",
        EMAIL_FROM: "Kafaa <no-reply@kfr.sa>",
        EMAIL_REPLY_TO: "support@kfr.sa",
      }),
      fetchImpl: async (_url, init) => {
        fetchCalls += 1;
        capturedAuth = String((init?.headers as Record<string, string>)?.Authorization || "");
        capturedBody = JSON.parse(String(init?.body || "{}"));
        return new Response(JSON.stringify({ id: "email_mock_001" }), { status: 200 });
      },
    },
  );
  assert.equal(fetchCalls, 1);
  assert.equal(resendOk.ok, true);
  assert.equal(resendOk.messageId, "email_mock_001");
  assert.equal(capturedAuth, "Bearer re_test_mock_key");
  assert.equal(capturedBody.from, "Kafaa <no-reply@kfr.sa>");
  assert.equal(capturedBody.reply_to, "support@kfr.sa");

  const resendErr = await sendTransactionalEmail(
    { to: "staff@example.test", subject: tpl.subject, html: tpl.html, text: tpl.text },
    {
      config: getEmailConfig({
        EMAIL_MODE: "resend",
        RESEND_API_KEY: "re_test_mock_key",
        EMAIL_FROM: "Kafaa <no-reply@kfr.sa>",
      }),
      fetchImpl: async () => new Response(JSON.stringify({ message: "Domain not verified" }), { status: 403 }),
    },
  );
  assert.equal(resendErr.ok, false);
  assert.equal(resendErr.statusCode, 403);
  assert.equal(resendErr.reason, "resend_http_error");
});

test("signed upload tickets, large-file policy checks, and magic-byte part checks enforce strict integrity", () => {
  const prevSecret = process.env.SESSION_SECRET;
  try {
    process.env.SESSION_SECRET = randomBytes(32).toString("hex");

    const ticket = signUploadTicket({
      userId: "emp-upload-1",
      category: "worker-videos",
      bucket: "kafaa-private",
      objectKey: randomBytes(16).toString("hex"),
      contentType: "video/mp4",
      expectedSize: 12 * 1024 * 1024,
      isPrivate: true,
      exp: Date.now() + 60_000,
    });
    const decoded = verifyUploadTicket(ticket);
    assert.equal(decoded?.userId, "emp-upload-1");
    assert.equal(decoded?.expectedSize, 12 * 1024 * 1024);

    // Tampered ticket or expired ticket rejected
    assert.equal(verifyUploadTicket(ticket.slice(0, -1) + "X"), null);
    const expiredTicket = signUploadTicket({
      userId: "emp-upload-1",
      category: "worker-videos",
      bucket: "kafaa-private",
      objectKey: "k-expired",
      contentType: "video/mp4",
      expectedSize: 1024,
      isPrivate: true,
      exp: Date.now() - 1000,
    });
    assert.equal(verifyUploadTicket(expiredTicket), null);

    // Policy size limits and proxy threshold
    assert.equal(DIRECT_UPLOAD_PROXY_THRESHOLD_BYTES, 4 * 1024 * 1024);
    const validVideo = validateDeclaredUpload("worker-videos", "clip.mp4", "video/mp4", 45 * 1024 * 1024);
    assert.equal(validVideo.ok, true);
    const oversizedVideo = validateDeclaredUpload("worker-videos", "clip.mp4", "video/mp4", 55 * 1024 * 1024);
    assert.equal(oversizedVideo.ok, false);
    if (!oversizedVideo.ok) assert.equal(oversizedVideo.status, 413);

    const validDoc = validateDeclaredUpload("contract-docs", "musaned.pdf", "application/pdf", 12 * 1024 * 1024);
    assert.equal(validDoc.ok, true);
    const blockedExe = validateDeclaredUpload("contract-docs", "payload.exe", "application/octet-stream", 1024);
    assert.equal(blockedExe.ok, false);

    // Synthetic JPEG header + footer match vs disguised SVG payload
    const jpegHead = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]);
    const jpegTail = Buffer.from([0xff, 0xd9]);
    assert.equal(matchesMagicBytesParts(jpegHead, jpegTail, 5 * 1024 * 1024, "image/jpeg"), true);
    assert.equal(matchesMagicBytesParts(jpegHead, Buffer.from([0x00, 0x00]), 5 * 1024 * 1024, "image/jpeg"), false);
    assert.equal(matchesMagicBytesParts(Buffer.from("<svg><script>"), jpegTail, 2048, "image/jpeg"), false);

    const mp4Head = Buffer.from([0x00, 0x00, 0x00, 0x18, 0x66, 0x74, 0x79, 0x70, 0x69, 0x73, 0x6f, 0x6d]);
    assert.equal(matchesMagicBytesParts(mp4Head, null, 20 * 1024 * 1024, "video/mp4"), true);

    // Admin CSP allows direct R2 PUT only on admin routes, while public CSP stays restricted
    const adminCsp = buildContentSecurityPolicy("nonce-1", true);
    const publicCsp = buildContentSecurityPolicy("nonce-2", false);
    assert.match(adminCsp, /connect-src[^;]*https:\/\/\*\.r2\.cloudflarestorage\.com/);
    assert.doesNotMatch(publicCsp, /r2\.cloudflarestorage\.com/);
  } finally {
    if (prevSecret === undefined) delete process.env.SESSION_SECRET;
    else process.env.SESSION_SECRET = prevSecret;
  }
});

test("PDF.js uses local self-hosted assets with eval disabled, and Cron endpoint forbids session-cookie access", async () => {
  const opts = buildSafePdfDocumentOptions(new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d]));
  assert.equal(opts.isEvalSupported, false);
  assert.equal(opts.disableFontFace, true);
  assert.ok(opts.cMapUrl.startsWith("/vendor/pdfjs/"));
  assert.ok(opts.standardFontDataUrl.startsWith("/vendor/pdfjs/"));

  const [musanedModal, clientExtractor, cronRoute, pkgRaw] = await Promise.all([
    readFile("src/components/admin/workers/musaned-cv-upload-modal.tsx", "utf8"),
    readFile("src/lib/pdf/client-extractor.ts", "utf8"),
    readFile("src/app/api/cron/expire-bookings/route.ts", "utf8"),
    readFile("package.json", "utf8"),
  ]);

  assert.doesNotMatch(musanedModal, /3\.11\.174|cdnjs\.cloudflare\.com\/ajax\/libs\/pdf\.js|pdfjs-dist@3\.11\.174/);
  assert.doesNotMatch(clientExtractor, /https?:\/\//);
  assert.match(clientExtractor, /isEvalSupported:\s*false/);
  const pdfDep = JSON.parse(pkgRaw).dependencies["pdfjs-dist"];
  assert.ok(typeof pdfDep === "string" && pdfDep.includes("6."), "Expected patched pdfjs-dist v6+ dependency");

  assert.doesNotMatch(cronRoute, /getCurrentSession|canManageInternalModule/);
  assert.match(cronRoute, /validateCronAuthorization/);
  assert.match(cronRoute, /export async function GET/);
  assert.match(cronRoute, /export async function POST/);
});

test("users.phone validator enforces Neon varchar(20) limit and track verification blocks unauthorized lookups", () => {
  const normalizedOk = validateUserContactFields({
    phone: "٠٥٥٠٠٠١١٢٢",
    whatsapp: "٩٦٦٥٥٠٠٠١١٢٢",
    jobTitle: "مستشار خدمة عملاء",
  });
  assert.equal(normalizedOk.ok, true);
  if (normalizedOk.ok) {
    assert.equal(normalizedOk.phone, "0550001122");
    assert.equal(normalizedOk.whatsapp, "966550001122");
  }

  const tooLongPhone = validateUserContactFields({ phone: "009665512345678901234" });
  assert.equal(tooLongPhone.ok, false);

  assert.equal(
    verifyContractOwnerFactor({
      searchQuery: "2900001234",
      verificationInput: "2900001234",
      contractVisaNumber: "2900001234",
      clientPrimaryPhone: "0550001122",
      clientNationalId: "1000001122",
    }),
    false,
    "Re-entering the searched visa number itself must not verify ownership",
  );
  assert.equal(
    verifyContractOwnerFactor({
      searchQuery: "0550001122",
      verificationInput: "+966550001122",
      contractVisaNumber: "2900001234",
      clientPrimaryPhone: "0550001122",
      clientNationalId: "1000001122",
    }),
    false,
    "Re-entering the same phone in +966 format must not self-verify a phone search",
  );
  assert.equal(
    verifyContractOwnerFactor({
      searchQuery: "ORD-42",
      verificationInput: "1122",
      clientPrimaryPhone: "0550001122",
      clientNationalId: "1000001122",
      contractVisaNumber: "2900001234",
    }),
    false,
    "Short 4-digit guess must be rejected",
  );
  assert.equal(
    verifyContractOwnerFactor({
      searchQuery: "MSN-88001",
      verificationInput: "٠٥٥٠٠٠١١٢٢",
      clientPrimaryPhone: "+966550001122",
      clientNationalId: "1000001122",
      contractVisaNumber: "2900001234",
    }),
    true,
  );
});

test("R2 client suppresses unsolicited presigned PUT checksums and private media streams use generous timeouts", async () => {
  const [{ S3Client, PutObjectCommand }, { getSignedUrl }] = await Promise.all([
    import("@aws-sdk/client-s3"),
    import("@aws-sdk/s3-request-presigner"),
  ]);
  const [r2Src, workerMediaSrc] = await Promise.all([
    readFile("src/lib/r2.ts", "utf8"),
    readFile("src/lib/security/worker-media.ts", "utf8"),
  ]);
  assert.match(r2Src, /requestChecksumCalculation:\s*"WHEN_REQUIRED"/);
  assert.match(r2Src, /responseChecksumValidation:\s*"WHEN_REQUIRED"/);
  assert.doesNotMatch(workerMediaSrc, /AbortSignal\.timeout\(\s*8_?000\s*\)/);

  const syntheticClient = new S3Client({
    region: "auto",
    endpoint: "https://0123456789abcdef0123456789abcdef.r2.cloudflarestorage.com",
    credentials: { accessKeyId: "test-key", secretAccessKey: "test-secret" },
    requestChecksumCalculation: "WHEN_REQUIRED",
    responseChecksumValidation: "WHEN_REQUIRED",
  });
  const url = await getSignedUrl(
    syntheticClient,
    new PutObjectCommand({
      Bucket: "kafaa-private",
      Key: "synth-object",
      ContentType: "video/mp4",
      ContentLength: 5_000_000,
      CacheControl: "private, no-store",
    }),
    { expiresIn: 120 },
  );
  assert.equal(new URL(url).search.includes("checksum"), false);
});
