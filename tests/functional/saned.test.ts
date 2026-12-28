import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { bookingMessage, filterWorkers, maleMaritalAr, mapSanedCv, NO_PHOTO, saudiMobile, type CountryPrices, type SanedCv } from "../../src/lib/saned/map";
import { REQUEST_NATIONALITIES, requestMessage, sanedRequestSchema } from "../../src/lib/validations/saned-request";
import { whatsAppTarget } from "../../src/lib/utils/whatsapp-link";
import { publicBookingSchema } from "../../src/lib/validations/booking";
import { isUnoptimizedImageSrc } from "../../src/lib/utils/image";
import { buildContentSecurityPolicy } from "../../src/lib/security/csp";

const COUNTRIES: CountryPrices[] = [
  { code: "KE", priceMuslim: 9500, priceNonMuslim: 8900, defaultPrice: 9000, defaultSalary: 1000 },
  { code: "PH", priceMuslim: null, priceNonMuslim: null, defaultPrice: 15000, defaultSalary: 1500 },
];

const cv = (over: Partial<SanedCv> = {}): SanedCv => ({
  code: "TEST2K", type: "recruitment", name: "Grace", status: "available", nationality: "KE", nationality_name: "كينيا", profession: "عاملة منزلية", gender: "female",
  age: 29, religion: "غير مسلم", marital_status: "عزباء", children: 0, education: "ثانوي", experience_years: 3, experience: null, about: null,
  experience_countries: [{ country: "السعودية", years: 3 }], languages: ["العربية"], skills: ["التنظيف", "الكوي", "القيادة"], height: 163, weight: 58,
  monthly_salary: null, price: null, photo: "https://example.test/api/site/v1/photo/a", photo_full: null, video: null, added_at: "2026-12-01T00:00:00.000Z", ...over,
});
const empty = cv({
  code: "TEST8K", name: null, nationality: "BI", nationality_name: "بوروندي", age: null, religion: null, marital_status: null, children: null, education: null, experience_years: null,
  experience_countries: [], languages: [], skills: [], height: null, weight: null, photo: null,
});

test("a worker from Saned takes the site's own shape, with the site's own price", () => {
  const w = mapSanedCv(cv(), COUNTRIES);
  assert.deepEqual([w.id, w.referenceCode, w.nationality, w.nationalityAr, w.status], ["TEST2K", "TEST2K", "kenya", "كينيا", "published"]);
  assert.deepEqual([w.recruitmentPrice, w.monthlySalary], [8900, 1000]);
  assert.equal(mapSanedCv(cv({ religion: "مسلم" }), COUNTRIES).recruitmentPrice, 9500);
  assert.equal(mapSanedCv(cv({ religion: null }), COUNTRIES).recruitmentPrice, 9000);
  assert.equal(mapSanedCv(cv({ monthly_salary: 1200 }), COUNTRIES).monthlySalary, 1200);
  assert.equal(mapSanedCv(cv({ status: "held" }), COUNTRIES).status, "reserved");
  assert.deepEqual([w.skills.cleaning, w.skills.washingIroning, w.skills.cooking], [true, true, false]);
  assert.deepEqual(w.saned?.otherSkills, ["القيادة"]);
  assert.equal(w.passportNumber, "");
});

test("what the CV doesn't say is never made up", () => {
  const w = mapSanedCv(empty, COUNTRIES);
  assert.deepEqual([w.religion, w.maritalStatus, w.experienceType], ["unknown", "unknown", "unknown"]);
  assert.deepEqual([w.age, w.recruitmentPrice, w.monthlySalary], [0, 0, 0]);
  assert.deepEqual([w.saned?.children, w.educationLevelAr, w.flag], [null, "", ""]);
  assert.equal(w.personalPhotoUrl, NO_PHOTO);
  assert.equal(w.nationalityEn, "Burundi");
  assert.equal(w.medicalFit, false);
  assert.equal(mapSanedCv(cv({ experience_years: 0, experience_countries: [] }), COUNTRIES).experienceType, "first_timer");
});

test("Saned's wordings for the marital status are understood, for women and men", () => {
  const of = (t: string) => mapSanedCv(cv({ marital_status: t }), []).maritalStatus;
  assert.deepEqual(["عزباء / أعزب", "عازبة", "متزوج/ة", "متزوجة", "مطلّق/ة", "مطلقة", "أرمل/ة", "أرملة"].map(of), ["single", "single", "married", "married", "divorced", "divorced", "widowed", "widowed"]);
});

test("a man from Saned gets his own marital word, a woman the site's", () => {
  assert.equal(maleMaritalAr(mapSanedCv(cv({ gender: "male", marital_status: "متزوج" }), [])), "متزوج");
  assert.equal(maleMaritalAr(mapSanedCv(cv({ marital_status: "متزوجة" }), [])), undefined);
  assert.equal(maleMaritalAr(mapSanedCv(cv({ gender: "male", marital_status: null }), [])), undefined);
});

test("the catalogue's filters find the right workers", () => {
  const all = [mapSanedCv(cv(), COUNTRIES), mapSanedCv(cv({ code: "TEST3K", name: "Siti", nationality: "ID", religion: "مسلم", age: 41, skills: ["الطبخ"], profession: "طباخ / طباخة" }), COUNTRIES), mapSanedCv(empty, COUNTRIES)];
  const codes = (f: Parameters<typeof filterWorkers>[1]) => filterWorkers(all, f).map((w) => w.id);
  assert.deepEqual(codes({}), ["TEST2K", "TEST3K", "TEST8K"]);
  assert.deepEqual(codes({ nationality: "kenya", religion: "all" }), ["TEST2K"]);
  assert.deepEqual(codes({ profession: "cook" }), ["TEST3K"]);
  assert.deepEqual(codes({ religion: "muslim" }), ["TEST3K"]);
  assert.deepEqual(codes({ ageRange: "21-29" }), ["TEST2K"]);
  assert.deepEqual(codes({ ageRange: "40+" }), ["TEST3K"]);
  assert.deepEqual(codes({ searchQuery: "siti" }), ["TEST3K"]);
});

test("a guard, a driver and the other jobs are each on their own, never among the housemaids", () => {
  const man = (code: string, profession: string) => mapSanedCv(cv({ code, profession, gender: "male", skills: ["التنظيف", "الطبخ", "رعاية الأطفال"] }), COUNTRIES);
  const all = [mapSanedCv(cv(), COUNTRIES), mapSanedCv(empty, COUNTRIES), man("GUARD2", "حارس منزل"), man("DRIVE2", "سائق خاص"), man("FARM22", "مزارع"), man("NURSE2", "ممرض / ممرضة منزلية"), man("MALE22", "عامل منزلي")];
  const codes = (profession: string) => filterWorkers(all, { profession }).map((w) => w.id);
  assert.deepEqual(codes("domestic_worker"), ["TEST2K", "TEST8K"]);
  assert.deepEqual(["cook", "nanny"].map((p) => codes(p).filter((c) => !c.startsWith("TEST"))), [[], []]);
  assert.deepEqual(["house_guard", "driver", "gardener", "nurse", "male_worker", "حارس منزل"].map(codes), [["GUARD2"], ["DRIVE2"], ["FARM22"], ["NURSE2"], ["MALE22"], ["GUARD2"]]);
  assert.equal(codes("all").length, 7);
  assert.deepEqual(filterWorkers(all, { gender: "female" }).map((w) => w.id), ["TEST2K", "TEST8K"]);
  assert.deepEqual(filterWorkers(all, { gender: "male", profession: "driver" }).map((w) => w.id), ["DRIVE2"]);
  assert.equal(filterWorkers(all, { gender: "all" }).length, 7);
  assert.equal(all[2].professionEn, "House Guard");
});

test("a booking for Saned: a Saudi mobile, the consent kept, and no ID in the message", () => {
  assert.deepEqual(["0500000001", "+966 50 000 0001", "00966500000001", "500000001"].map(saudiMobile), Array(4).fill("0500000001"));
  assert.deepEqual(["971501234567", "0112345678", "05000"].map(saudiMobile), [null, null, null]);
  const parsed = publicBookingSchema.parse({ clientName: "عميل تجريبي", clientPhone: "0500000001", workerCvId: "TEST2K", clientIdNumber: "1000000000", hijriBirthDate: "1405/01/01", visaNumber: "1900000001", notes: "بعد العصر", consent: true });
  assert.equal(parsed.consent, true);
  const message = bookingMessage(parsed)!;
  assert.equal(message, "رقم التأشيرة: 1900000001\nبعد العصر");
  assert.doesNotMatch(message, /1000000000|1405/);
  assert.equal(bookingMessage({}), null);
});

test("Saned's pictures aren't copied here, and localhost is allowed while developing only", () => {
  assert.equal(isUnoptimizedImageSrc("https://getsaned.com/api/site/v1/photo/abc?kind=full"), true);
  assert.equal(isUnoptimizedImageSrc("https://example.test/photo.jpg"), false);
  assert.doesNotMatch(buildContentSecurityPolicy("n", false), /localhost/);
});

const realFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = realFetch; delete process.env.SANED_KEY; });
const answer = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

test("the link: off without a key, every page read, and a passing fault isn't «not found»", async () => {
  const { sanedCv, sanedCvs, sanedLinked, sanedBook } = await import("../../src/lib/saned/client");
  assert.equal(sanedLinked(), false);
  process.env.SANED_KEY = "web_live_test";
  assert.equal(sanedLinked(), true);

  const seen: { url: string; auth: string | null }[] = [];
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    seen.push({ url, auth: new Headers(init.headers).get("authorization") });
    const offset = Number(new URL(url).searchParams.get("offset"));
    return answer(200, { data: Array.from({ length: offset === 200 ? 50 : 100 }, (_, i) => cv({ code: `C${offset + i}` })), pagination: { total: 250 } });
  }) as typeof fetch;
  assert.equal((await sanedCvs()).length, 250);
  assert.equal(seen.length, 3);
  assert.ok(seen.every((s) => s.auth === "Bearer web_live_test" && !s.url.includes("web_live") && s.url.includes("type=recruitment")));

  const errors = console.error;
  console.error = () => {};
  try {
    globalThis.fetch = (async () => { throw new TypeError("down"); }) as unknown as typeof fetch;
    assert.equal((await sanedCvs()).length, 250, "the last good list stands in for a few minutes");
    await assert.rejects(sanedCv("TESTAA"));
    globalThis.fetch = (async () => answer(403, { error: "link_off", message: "off" })) as unknown as typeof fetch;
    assert.deepEqual(await sanedCvs(), [], "the office switched it off: nobody shows");
    assert.equal(await sanedCv("TESTBB"), null);
    globalThis.fetch = (async () => answer(404, { error: "not_found", message: "" })) as unknown as typeof fetch;
    assert.equal(await sanedCv("TESTCC"), null);
    globalThis.fetch = (async () => { throw new Error("an old address must not be asked for"); }) as unknown as typeof fetch;
    assert.equal(await sanedCv("6f9619ff-8b86-d011-b42d-00c04fc964ff"), null);
    globalThis.fetch = (async () => answer(200, { data: cv({ type: "rental" }) })) as unknown as typeof fetch;
    assert.equal(await sanedCv("TESTDD"), null, "rental workers aren't offered here");
    globalThis.fetch = (async () => answer(409, { error: "held", message: "محجوزة" })) as unknown as typeof fetch;
    assert.deepEqual(await sanedBook({ cv_code: "TEST2K", name: "x", phone: "0500000001", city: null, message: null, consent: true }), { ok: false, status: 409, error: "held", message: "محجوزة", fields: undefined });
  } finally {
    console.error = errors;
  }
});

const request = (over: Record<string, unknown> = {}) => sanedRequestSchema.safeParse({ type: "recruitment", nationality: "KE", name: "عميل تجريبي", phone: "0500000000", consent: true, ...over });

test("a special request needs a wish, a Saudi mobile and the customer's consent", () => {
  assert.equal(request().success, true);
  assert.equal(request({ nationality: "" }).success, false);
  assert.equal(request({ nationality: "", notes: "تجيد الطبخ" }).success, true);
  assert.equal(request({ phone: "12345678" }).success, false);
  assert.equal(request({ consent: false }).success, false);
  assert.equal(request({ name: "0500000000" }).success, false);
  assert.equal(request({ phone: "٠٥٠٠٠٠٠٠٠٠" }).data?.phone, "0500000000");
  assert.equal(request({ nationality: "XX", notes: "x" }).data?.nationality, null);
});

test("a recruitment CV is booked from its own page only; a rental worker needs no wishes", () => {
  assert.equal(request({ cvCode: "TEST2K" }).success, false);
  assert.equal(request({ type: "rental", cvCode: "TEST2K", nationality: "" }).success, true);
  assert.equal(request({ type: "rental", cvCode: "TEST2K", rentalPeriod: "monthly", rentalQuantity: "٢" }).data?.rentalQuantity, 2);
  assert.equal(request({ type: "rental", cvCode: "TEST2K", rentalPeriod: "monthly", rentalQuantity: "كثير" }).success, false);
});

test("the office reads a special request as one, with what the customer wants", () => {
  const { data } = request({ religion: "muslim", age: "30-39", experience: "experienced", notes: "تجيد الطبخ" });
  assert.equal(requestMessage(data!), "طلب خاص من الموقع\nالديانة: الإسلام\nالعمر: من 30 إلى 39\nالخبرة: لديها خبرة سابقة\nتجيد الطبخ");
  assert.equal(requestMessage(request({ type: "rental", cvCode: "TEST2K" }).data!), null);
  assert.deepEqual(REQUEST_NATIONALITIES.map((n) => n.code), ["PH", "ID", "LK", "ET", "KE", "UG"]);
});

test("only links that write to someone are WhatsApp chats", () => {
  assert.deepEqual(whatsAppTarget("https://api.whatsapp.com/send?phone=966500000000&text=%D9%85%D8%B1%D8%AD%D8%A8%D8%A7"), { number: "966500000000", message: "مرحبا" });
  assert.deepEqual(whatsAppTarget("https://wa.me/966500000000"), { number: "966500000000", message: "" });
  assert.equal(whatsAppTarget("https://api.whatsapp.com/send?text=hi"), null);
  assert.equal(whatsAppTarget("https://example.test/966500000000"), null);
  assert.equal(whatsAppTarget("#"), null);
});
