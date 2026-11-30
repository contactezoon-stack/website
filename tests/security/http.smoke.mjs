import assert from "node:assert/strict";
import { test } from "node:test";

const base = new URL(process.env.KAFAA_TEST_BASE_URL ?? "http://127.0.0.1:31883");
assert.equal(base.protocol, "http:");
assert.equal(base.hostname, "127.0.0.1", "The HTTP smoke suite is restricted to a local test server.");

const cases = [
  ["GET", "/", 200],
  ["GET", "/offer", 200],
  ["GET", "/workers", 200],
  ["GET", "/admin/login", 200],
  ["GET", "/admin/reset-password", 200],
  ["GET", "/admin/operations/archive", 307],
  ["GET", "/api/cron/expire-bookings", 401],
  ["POST", "/api/cron/expire-bookings", 401],
  ["POST", "/api/upload", 401],
  ["POST", "/api/upload/sign", 401],
  ["POST", "/api/upload/complete", 401],
  ["POST", "/api/workers/parse-musaned", 401],
  ["POST", "/api/upload/presigned", 404],
  ["POST", "/api/translate", 401],
  ["GET", "/uploads/contract-docs/fixture.pdf", 404],
  ["GET", "/api/local-media/passport-scans/fixture.jpg", 404],
  ["GET", "/api/worker-media/unassigned", 404],
  ["GET", "/api/proxy-image", 403],
  ["GET", "/security-check-absent", 404],
  ["GET", "/api/auth/logout", 303],
  ["GET", "/api/auth/logout", 403, { "Sec-Fetch-Site": "cross-site" }],
];

test("production route smoke checks and per-document CSP", async () => {
  const nonces = await Promise.all(cases.map(async ([method, path, status, headers]) => {
    const response = await fetch(new URL(path, base), {
      method, headers, redirect: "manual", signal: AbortSignal.timeout(15_000),
    });
    assert.equal(response.status, status, path);
    if (path === "/admin/operations/archive") {
      assert.match(response.headers.get("location") ?? "", /\/admin\/login/);
    }
    if (path === "/api/auth/logout" && status === 303) {
      assert.equal(response.headers.get("location"), "/admin/login");
    }
    if (path === "/security-check-absent") {
      const html = await response.text();
      assert.ok(/<h1[^>]*>(?:عذراً، هذه الصفحة غير موجودة|Sorry, this page was not found)<\/h1>/.test(html),
        "expected the site's not-found heading");
      assert.ok(html.includes('href="/"') && html.includes('href="/workers"'),
        "expected the not-found links to home and the worker catalog");
    }
    if (status !== 200) return null;

    const csp = response.headers.get("content-security-policy") ?? "";
    const html = await response.text();
    const nonce = csp.match(/nonce-([^']+)/)?.[1];
    assert.ok(nonce && html.includes('nonce="' + nonce + '"'), path);
    if (path === "/admin/login") {
      assert.doesNotMatch(csp, /googletagmanager|facebook/);
      assert.doesNotMatch(html, /snapchat-pixel|google-tag-init/);
    }
    if (path === "/") {
      assert.doesNotMatch(html, /id="global-page-loader"/);
      const hero = html.match(/<main\b[^>]*><section\b[^>]*>[\s\S]*?<\/section>/);
      assert.ok(hero, "expected the actual hero in the initial HTML");
      const firstDeferredSection = html.search(/\bhidden id="S:/);
      assert.ok(firstDeferredSection < 0 || hero.index < firstDeferredSection, "the hero must be visible before deferred sections");
      assert.match(hero[0], /<h1\b/);
      const banners = hero[0].match(/<img\b[^>]*>/g) ?? [];
      assert.equal(banners.length, 1, "only the initial banner should be requested on entry");
      assert.match(banners[0], /loading="eager"/);
      assert.match(banners[0], /fetchpriority="high"/i);
    }
    return nonce;
  }));
  assert.equal(new Set(nonces.filter(Boolean)).size, 5);

  const workerAssetRes = await fetch(new URL("/vendor/pdfjs/pdf.worker.min.mjs", base), {
    method: "GET",
    redirect: "manual",
    signal: AbortSignal.timeout(15_000),
  });
  assert.equal(workerAssetRes.status, 200, "/vendor/pdfjs/pdf.worker.min.mjs");
});
