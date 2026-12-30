import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { EN } from "../../src/v2/en";
import { renderBody, toEnglish } from "../../src/v2/markup";
import type { Contact } from "../../src/v2/data";

const ARABIC = /[\u0600-\u06ff]/;
const contact = {
  whatsapp: "966532986666", whatsappLocal: "0532986666", phone: "0163637171", email: "info@kafaa-recruitment.com",
  license: "4027836", cr: "1131317540", address: "", x: "", instagram: "", tiktok: "", snapchat: "", hero: [],
} as unknown as Contact;

test("no Arabic phrase is left on the English pages", () => {
  const html = renderBody("home", contact, true, "en")
    .replace(/\s(data-[\w-]+|value)="[^"]*"/g, "")
    .replace(/<a [^>]*lang="ar"[\s\S]*?<\/a>/g, "");
  const left = (html.match(/<[^>]*>|[^<]+/g) ?? []).filter((part) => ARABIC.test(part));
  assert.deepEqual(left, []);
});

test("every phrase in the page script has English wording", () => {
  const source = readFileSync("src/v2/app.js", "utf8");
  const phrases = [...source.matchAll(/\bT\('((?:[^'\\]|\\.)*)'\)/g)].map((match) => match[1]);
  assert.ok(phrases.length > 300);
  assert.deepEqual(phrases.filter((phrase) => !(phrase in EN)), []);
});

test("values sent to the office stay Arabic", () => {
  assert.equal(toEnglish("<option>بريدة</option>"), '<option value="بريدة">Buraidah</option>');
  assert.equal(toEnglish('<button data-v="مسلمة">مسلمة</button>'), '<button data-v="مسلمة">Muslim</button>');
});
