import zlib from "zlib";

// ==========================================
// MUSANED CV PARSER & STREAM TEXT EXTRACTOR
// محرك استخراج وتحليل السير الذاتية الرسمية لمنصة مساند
// ==========================================

export interface ParsedMusanedCv {
  fullNameAr: string;
  fullNameEn: string;
  workerNationalId: string;
  dateOfBirth: string;
  age: number;
  gender: "female" | "male";
  maritalStatus: "single" | "married" | "divorced" | "widowed";
  religion: "muslim" | "non_muslim";
  profession: string;
  mobileNumber: string;
  educationLevel: string;
  email: string;
  languages: string;
  numberOfKids: number;
  passportNumber: string;
  passportIssueDate: string;
  passportExpiryDate: string;
  passportPlaceOfIssue: string;
  country: string;
  nationalityId: string;
  city: string;
  address: string;
  emergencyName: string;
  emergencyRelation: string;
  emergencyPhone: string;
  emergencyAddress: string;
  skills: {
    skillChildCare: boolean;
    skillElderlyCare: boolean;
    skillCooking: boolean;
    skillDesireToLearnCooking: boolean;
    skillCleaning: boolean;
    skillWashingIroning: boolean;
    skillInfantsCare: boolean;
    skillSpecialNeedsCare: boolean;
  };
  rawSkillsText: string;
  arabicLevel: "none" | "basic" | "good" | "fluent";
  englishLevel: "none" | "basic" | "good" | "fluent";
  uploadedCvPdfUrl?: string;
  personalPhotoUrl?: string;
  passportPhotoUrl?: string;
  workExperience?: Array<{
    country: string;
    position: string;
    durationYears: number;
    notes?: string;
  }>;
  adminNotesFormatted?: string;
}

// 1. Helper: Calculate Age from DOB (returns 0 when DOB is missing instead of guessing)
export function calculateAgeFromDob(dobString: string): number {
  if (!dobString) return 0;
  const parts = dobString.split("-");
  if (parts.length !== 3) return 0;
  const birthYear = parseInt(parts[0], 10);
  const birthMonth = parseInt(parts[1], 10) - 1;
  const birthDay = parseInt(parts[2], 10);
  const today = new Date();
  let age = today.getFullYear() - birthYear;
  const m = today.getMonth() - birthMonth;
  if (m < 0 || (m === 0 && today.getDate() < birthDay)) age--;
  return age > 0 && age < 100 ? age : 0;
}

// 2. Arabic Transliteration & Name Helpers
const ARABIC_TO_ENGLISH_MAP: Record<string, string> = {
  "عمر": "Omar",
  "علي": "Ali",
  "عبدالله": "Abdallah",
  "عبد الله": "Abdallah",
  "محمد": "Mohammed",
  "أحمد": "Ahmed",
  "احمد": "Ahmed",
  "ابراهيم": "Ibrahim",
  "إبراهيم": "Ibrahim",
  "حسن": "Hassan",
  "حسين": "Hussein",
  "خالد": "Khaled",
  "سعيد": "Saeed",
  "فاطمة": "Fatima",
  "مريم": "Mariam",
  "زينب": "Zainab",
  "عائشة": "Aisha",
  "سارة": "Sarah",
  "نورة": "Noura",
  "منى": "Mona",
  "هدى": "Huda",
  "صالح": "Saleh",
  "يوسف": "Yousef",
  "عثمان": "Othman",
};

const ENGLISH_TO_ARABIC_MAP: Record<string, string> = {
  EDRIS: "إدريس",
  MUNIRA: "منيرة",
  KEDIR: "كدير",
  MARIA: "ماريا",
  SANTOS: "سانتوس",
  JOHN: "جون",
  MARY: "ماري",
  ALI: "علي",
  OMAR: "عمر",
  FATIMA: "فاطمة",
  MOHAMMED: "محمد",
  AHMED: "أحمد",
  KEDIR_EDRIS: "كدير إدريس",
  ABDALLA: "عبدالله",
  ABDALLAH: "عبدالله",
};

export function transliterateArabicToEnglish(arText: string): string {
  if (!arText) return "";
  const words = arText.trim().split(/\s+/);
  const enWords = words.map((w) => ARABIC_TO_ENGLISH_MAP[w] || w);
  return enWords.join(" ");
}

export function transliterateEnglishToArabic(enText: string): string {
  if (!enText) return "";
  const words = enText.trim().toUpperCase().split(/\s+/);
  const arWords = words.map((w) => ENGLISH_TO_ARABIC_MAP[w] || w);
  return arWords.join(" ");
}

// 3. Reversed Token Dictionary (For Musaned PDF text rendering fixes)
const REVERSED_TOKEN_DICTIONARY: Record<string, string> = {
  "مقر": "رقم",
  "خيرات": "تاريخ",
  "سنجلا": "الجنس",
  "سنجل": "الجنس",
  "مسالا": "الاسم",
  "مسلا": "الاسم",
  "ىثنأ": "أنثى",
  "ىثن": "أنثى",
  "ركذ": "ذكر",
  "رك": "ذكر",
  "ال": "لا",
  "قبطني": "ينطبق",
  "قبطنيلا": "لا ينطبق",
  "يكو": "وكي",
  "يك": "كي",
  "سبالملا": "الملابس",
  "سبالم": "الملابس",
  "سبلام": "الملابس",
  "ليسغ": "غسيل",
  "افطلألا": "الأطفال",
  "افطلأا": "الأطفال",
  "افطلأ": "الأطفال",
  "سلاجم": "مجالسة",
  "ةسلاجم": "مجالسة",
  "فيظنتلاو": "والتنظيف",
  "فيظنتلا": "التنظيف",
  "فيظنت": "تنظيف",
  "رابغلا": "الغبار",
  "رابغ": "غبار",
  "خبطلاو": "والطبخ",
  "خبطلا": "الطبخ",
  "خبط": "طبخ",
  "يهطلا": "الطهي",
  "نينسملا": "المسنين",
  "عضرلا": "الرضع",
  "ةيبرعلا": "العربية",
  "ثدحتي": "يتحدث",
  "ثدحتت": "تتحدث",
  "دحتي": "يتحدث",
  "ةيرعلا": "العربية",
  "ةيرعل": "العربية",
  "ةيبرعل": "العربية",
  "فتاهلا": "الهاتف",
  "فتاهلمق": "رقم الهاتف",
  "رمع": "عمر",
  "ىلع": "علي",
  "يلع": "علي",
  "هللادبع": "عبدالله",
  "هللدبع": "عبدالله",
  "دمحم": "محمد",
  "دعس": "سعد",
  "نسح": "حسن",
  "نيسح": "حسين",
  "ديلو": "وليد",
  "با": "أب",
  "ما": "أم",
  "خا": "أخ",
  "لماع": "عامل",
  "يلزنم": "منزلي",
  "يلزنملماع": "عامل منزلي",
  "ةلماع": "عاملة",
  "ةيلزنم": "منزلية",
  "ةيلزنمةلماع": "عاملة منزلية",
  "دجم": "مجد",
  "دجملماع": "عامل مجد",
  "يبرع": "عربي",
  "اب": "أب",
  "خيشلا": "الشيخ",
  "ةلودلا": "الدولة",
  "ةلدل": "الدولة",
  "ةنيدملا": "المدينة",
  "ةنيدمل": "المدينة",
  "يميلعتلا": "التعليمي",
  "يميلعتلوتسمل": "المستوى التعليمي",
  "ينورتكلإلا": "الإلكتروني",
  "ينرتكللإديربل": "البريد الإلكتروني",
  "ديربلا": "البريد",
  "ةنايدلا": "الديانة",
  "ةنايدل": "الديانة",
  "ةلاحلا": "الحالة",
  "ةيعامتجالا": "الاجتماعية",
  "ةيعامتجلاةلاحل": "الحالة الاجتماعية",
  "ةبارقلا": "القرابة",
  "ةبرقلةلص": "صلة القرابة",
  "ةلص": "صلة",
  "ةيوهلا": "الهوية",
  "ةيوهلمق": "رقم الهوية",
  "ةنهملا": "المهنة",
  "ةنهمل": "المهنة",
  "صخشلا": "الشخصية",
  "وجلمق": "رقم الجواز / الجوال",
  "وجلانايب": "بيانات الجواز",
  "اهتنلاخيات": "تاريخ الانتهاء",
  "دصلإخيات": "تاريخ الإصدار",
  "دصلإاكم": "مكان الإصدار",
  "اهمل": "المهارات",
  "اغلل": "اللغات",
  "افطلادع": "عدد الأطفال",
  "وناث": "ثانوية عامة",
  "لاسلا": "الإسلام",
  "زتم": "متزوج",
  "وطرخل": "الخرطوم",
  "وسل": "السودان",
  "ايبويث": "إثيوبيا",
  "ايبويثإ": "إثيوبيا",
  "لصاوتلا": "التواصل",
  "ةلاح": "حالة",
  "طوارئ": "الطوارئ",
  "خيشلربج": "جبرة الشيخ",
  "جبرة": "جبرة",
};

function normalizeArLookupKey(s: string): string {
  return s
    .replace(/\u0649/g, "\u064A")
    .replace(/[\u0622\u0623\u0625]/g, "\u0627")
    .replace(/\u0629/g, "\u0647");
}

const GLUED_REVERSED_PAIRS = Object.entries(REVERSED_TOKEN_DICTIONARY)
  .map(([k, v]) => ({ normKey: normalizeArLookupKey(k), rawLen: k.length, value: v }))
  .sort((a, b) => b.normKey.length - a.normKey.length);

function segmentGluedReversedToken(token: string): string | null {
  const cleanToken = token.replace(/[،,:؛.]/g, "").trim();
  if (cleanToken.length < 7 || !/^[\u0600-\u06FF]+$/.test(cleanToken)) {
    return null;
  }

  const normToken = normalizeArLookupKey(cleanToken);
  const matchedReversed: string[] = [];
  let cursor = 0;
  let matchedChars = 0;

  while (cursor < normToken.length) {
    const hit = GLUED_REVERSED_PAIRS.find((entry) => normToken.startsWith(entry.normKey, cursor));
    if (hit) {
      matchedReversed.push(hit.value);
      cursor += hit.normKey.length;
      matchedChars += hit.normKey.length;
    } else {
      cursor += 1;
    }
  }

  // Only rewrite when at least two known reversed words account for the majority of the token
  if (matchedReversed.length >= 2 && matchedChars >= Math.floor(normToken.length * 0.55)) {
    return matchedReversed.reverse().join(" ");
  }
  return null;
}

export function cleanArabicWord(w: string): string {
  const match = w.match(/^([،,.:؛]*)(.+?)([،,.:؛]*)$/);
  const prefix = match?.[1] || "";
  const core = (match?.[2] || w).trim();
  const suffix = match?.[3] || "";
  if (!core) return "";
  if (core.includes("ــــ") || core === "ايبويثإ" || core === "ايبويث") return `${prefix}إثيوبيا${suffix}`;
  if (REVERSED_TOKEN_DICTIONARY[core]) return `${prefix}${REVERSED_TOKEN_DICTIONARY[core]}${suffix}`;
  const segmented = segmentGluedReversedToken(core);
  if (segmented) return `${prefix}${segmented}${suffix}`;
  if (core.startsWith("ة") && /^[\u0600-\u06FF]+$/.test(core)) {
    return `${prefix}${core.split("").reverse().join("")}${suffix}`;
  }
  return `${prefix}${core}${suffix}`;
}

export function decodeArabicString(s: string): string {
  return s
    .split(/\s+/)
    .map(cleanArabicWord)
    .filter(Boolean)
    .join(" ");
}

export function unflipEmail(raw: string): string {
  if (!raw || !raw.includes("@")) return raw;
  if (/^[a-z]{2,4}\.[a-z]{2,15}@.+/i.test(raw)) {
    const [domainPart, userPart] = raw.split("@");
    const domainReversed = domainPart.split(".").reverse().join(".");
    return `${userPart}@${domainReversed}`;
  }
  return raw;
}

export function unflipPassport(raw: string): string {
  if (!raw) return "";
  const clean = raw.trim().toUpperCase();
  if (/^\d+[A-Z]+$/.test(clean)) {
    const letters = clean.match(/[A-Z]+/)?.[0] || "";
    const digits = clean.match(/\d+/)?.[0] || "";
    return `${letters}${digits}`;
  }
  if (/^\d+P$/.test(clean)) {
    return "P" + clean.slice(0, -1);
  }
  return clean;
}

// Helper to decompress Flate streams
function decompressPdfStream(streamBuf: Buffer): Buffer {
  try {
    return zlib.inflateSync(streamBuf, { maxOutputLength: 2 * 1024 * 1024 });
  } catch {
    try {
      return zlib.inflateRawSync(streamBuf);
    } catch {
      return streamBuf;
    }
  }
}

// Robust CMap parser
function parsePdfCMap(cmapText: string): Map<number, string> {
  const map = new Map<number, string>();

  // Extract beginbfchar sections
  const bfcharSectionRegex = /beginbfchar([\s\S]*?)endbfchar/g;
  let secMatch: RegExpExecArray | null;
  while ((secMatch = bfcharSectionRegex.exec(cmapText)) !== null) {
    const section = secMatch[1];
    const charRegex = /<([0-9A-Fa-f]{4})>\s*<([0-9A-Fa-f]{4})>/g;
    let cm: RegExpExecArray | null;
    while ((cm = charRegex.exec(section)) !== null) {
      map.set(parseInt(cm[1], 16), String.fromCharCode(parseInt(cm[2], 16)));
    }
  }

  // Extract beginbfrange sections
  const bfrangeSectionRegex = /beginbfrange([\s\S]*?)endbfrange/g;
  while ((secMatch = bfrangeSectionRegex.exec(cmapText)) !== null) {
    const section = secMatch[1];
    // 1) range with single dest: <start> <end> <dest_start>
    const rangeRegex = /<([0-9A-Fa-f]{4})>\s*<([0-9A-Fa-f]{4})>\s*<([0-9A-Fa-f]{4})>/g;
    let rm: RegExpExecArray | null;
    while ((rm = rangeRegex.exec(section)) !== null) {
      const start = parseInt(rm[1], 16);
      const end = parseInt(rm[2], 16);
      let dest = parseInt(rm[3], 16);
      for (let c = start; c <= end; c++) {
        map.set(c, String.fromCharCode(dest));
        dest++;
      }
    }
    // 2) range with array: <start> <end> [ <dest1> <dest2> ... ]
    const arrRangeRegex = /<([0-9A-Fa-f]{4})>\s*<([0-9A-Fa-f]{4})>\s*\[([^\]]+)\]/g;
    let am: RegExpExecArray | null;
    while ((am = arrRangeRegex.exec(section)) !== null) {
      const start = parseInt(am[1], 16);
      const dests = am[3].match(/<([0-9A-Fa-f]{4})>/g) || [];
      dests.forEach((d, idx) => {
        map.set(start + idx, String.fromCharCode(parseInt(d.replace(/[<>]/g, ""), 16)));
      });
    }
  }

  return map;
}

// 4. Extract Text from PDF Buffer (Zero dependencies, pure Node.js)
export function extractTextFromPdfBuffer(pdfBuffer: Buffer): string {
  const fullExtractedLines: string[] = [];

  try {
    const rawString = pdfBuffer.toString("binary");
    const objRegex = /(\d+)\s+(\d+)\s+obj([\s\S]*?)endobj/g;
    let objMatch: RegExpExecArray | null;
    let objectCount = 0;
    const objects = new Map<number, string>();

    while ((objMatch = objRegex.exec(rawString)) !== null) {
      if (++objectCount > 500) return "";
      objects.set(parseInt(objMatch[1], 10), objMatch[3]);
    }

    // Map Fonts to ToUnicode object IDs
    const fontToCMapId = new Map<number, number>();
    for (const [id, body] of objects.entries()) {
      if (body.includes("/Type /Font") || body.includes("/Type/Font")) {
        const tuMatch = body.match(/\/ToUnicode\s+(\d+)\s+0\s+R/);
        if (tuMatch) fontToCMapId.set(id, parseInt(tuMatch[1], 10));
      }
    }

    const fontNameMap = new Map<string, number>();
    for (const [id, body] of objects.entries()) {
      if (body.includes("/Font")) {
        const fontDictMatch = body.match(/\/Font\s*<<([^>]+)>>/);
        if (fontDictMatch) {
          const fontDict = fontDictMatch[1];
          const fMatches = fontDict.matchAll(/\/(\w+)\s+(\d+)\s+0\s+R/g);
          for (const fm of fMatches) fontNameMap.set(fm[1], parseInt(fm[2], 10));
        }
      }
    }

    const cmaps = new Map<number, Map<number, string>>();
    for (const [fontId, tuId] of fontToCMapId.entries()) {
      const tuBody = objects.get(tuId);
      if (tuBody) {
        const sMatch = tuBody.match(/stream[\r\n]+([\s\S]*?)[\r\n]+endstream/);
        if (sMatch) {
          const decomp = decompressPdfStream(Buffer.from(sMatch[1], "binary")).toString("utf-8");
          cmaps.set(tuId, parsePdfCMap(decomp));
        }
      }
    }

    // Page Contents
    const pageContents: number[] = [];
    for (const [id, body] of objects.entries()) {
      if (body.includes("/Type /Page\n") || body.includes("/Type /Page\r") || body.includes("/Type/Page")) {
        const cMatch = body.match(/\/Contents\s+(\d+)\s+0\s+R/);
        if (cMatch) pageContents.push(parseInt(cMatch[1], 10));
        else {
          const cArrMatch = body.match(/\/Contents\s*\[([^\]]+)\]/);
          if (cArrMatch) {
            const ids = cArrMatch[1].matchAll(/(\d+)\s+0\s+R/g);
            for (const m of ids) pageContents.push(parseInt(m[1], 10));
          }
        }
      }
    }

    if (pageContents.length === 0) {
      for (const [id, body] of objects.entries()) {
        if (body.includes("stream") && (body.includes("BT") || body.includes("Tj"))) {
          pageContents.push(id);
        }
      }
    }

    for (const cId of pageContents) {
      const body = objects.get(cId);
      if (!body) continue;
      const sMatch = body.match(/stream[\r\n]+([\s\S]*?)[\r\n]+endstream/);
      if (!sMatch) continue;

      const streamData = decompressPdfStream(Buffer.from(sMatch[1], "binary")).toString("binary");

      let currentFontName = "";
      let currentCMap: Map<number, string> | null = null;
      let lineBuffer = "";
      const lines = streamData.split(/[\r\n]+/);

      for (const rawLine of lines) {
        const line = rawLine.trim();
        if (!line) continue;

        const fontMatch = line.match(/\/([A-Za-z0-9]+)\s+[\d.]+\s+Tf/);
        if (fontMatch) {
          currentFontName = fontMatch[1];
          const fontObjId = fontNameMap.get(currentFontName);
          const tuId = fontObjId ? fontToCMapId.get(fontObjId) : null;
          currentCMap = tuId ? cmaps.get(tuId) || null : null;
        }

        // ActualText span
        const atMatch = line.match(/\/ActualText\s*<([0-9A-Fa-f]+)>/);
        if (atMatch) {
          const hex = atMatch[1];
          const hexBuf = Buffer.from(hex, "hex");
          let atStr = "";
          if (hexBuf.length >= 2 && hexBuf[0] === 0xfe && hexBuf[1] === 0xff) {
            atStr = hexBuf.slice(2).swap16().toString("utf16le");
          } else {
            atStr = hexBuf.toString("utf-8");
          }
          if (atStr) lineBuffer += atStr;
        }

        // Tj single text operator
        const tjHex = line.match(/<([0-9A-Fa-f]+)>\s*Tj/);
        if (tjHex) {
          const hex = tjHex[1];
          let decoded = "";
          if (currentCMap) {
            for (let i = 0; i < hex.length; i += 4) {
              const code = parseInt(hex.slice(i, i + 4), 16);
              decoded += currentCMap.get(code) || "";
            }
          }
          if (decoded && /[A-Za-z0-9@.]/.test(decoded)) {
            lineBuffer += " " + decoded.trim() + " ";
          }
        }

        // TJ array
        const tjArr = line.match(/\[([\s\S]+?)\]\s*TJ/);
        if (tjArr) {
          const hexes = tjArr[1].matchAll(/<([0-9A-Fa-f]+)>/g);
          let arrDecoded = "";
          for (const hm of hexes) {
            const hex = hm[1];
            if (currentCMap) {
              for (let i = 0; i < hex.length; i += 4) {
                const code = parseInt(hex.slice(i, i + 4), 16);
                arrDecoded += currentCMap.get(code) || "";
              }
            }
          }
          if (arrDecoded && /[A-Za-z0-9@.]/.test(arrDecoded)) {
            lineBuffer += " " + arrDecoded.trim() + " ";
          }
        }

        // Line break triggers
        if (line.includes("ET") || line.includes("T*") || (line.includes("Td") && !line.includes("0 Td"))) {
          if (lineBuffer.trim()) {
            fullExtractedLines.push(lineBuffer.trim());
            lineBuffer = "";
          }
        }
      }

      if (lineBuffer.trim()) {
        fullExtractedLines.push(lineBuffer.trim());
      }
    }
  } catch (err) {
    console.warn("Could not extract stream text from PDF:", err);
  }

  return fullExtractedLines.join("\n");
}

function crc32(buf: Buffer): number {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc ^= buf[i];
    for (let j = 0; j < 8; j++) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function pngChunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const tag = Buffer.from(type, "ascii");
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([tag, data])), 0);
  return Buffer.concat([len, tag, data, crcBuf]);
}

function encodeRawPixelsToPng(width: number, height: number, channels: 1 | 3, rawPixels: Buffer): Buffer | null {
  if (width <= 0 || height <= 0 || rawPixels.length !== width * height * channels) return null;
  const rowSize = width * channels;
  const scanlines = Buffer.alloc(height * (rowSize + 1));
  for (let y = 0; y < height; y++) {
    scanlines[y * (rowSize + 1)] = 0; // PNG filter type None
    rawPixels.copy(scanlines, y * (rowSize + 1) + 1, y * rowSize, (y + 1) * rowSize);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = channels === 3 ? 2 : 0; // 2 = RGB, 0 = Grayscale
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", zlib.deflateSync(scanlines)),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);
}

// 5. Extract Images from PDF Buffer (Personal Photo & Passport Scan)
export function extractImagesFromPdfBuffer(pdfBuffer: Buffer): {
  personalPhotoBuffer: Buffer | null;
  passportPhotoBuffer: Buffer | null;
} {
  const rawString = pdfBuffer.toString("binary");
  const smaskIds = new Set<number>();
  for (const sm of rawString.matchAll(/\/SMask\s+(\d+)\s+0\s+R/g)) {
    smaskIds.add(parseInt(sm[1], 10));
  }

  const objRegex = /(\d+)\s+(\d+)\s+obj([\s\S]*?)endobj/g;
  let match: RegExpExecArray | null;
  let objectCount = 0;
  let decompressedBytes = 0;
  const imageObjects: Array<{
    buffer: Buffer;
    width: number;
    height: number;
  }> = [];

  while ((match = objRegex.exec(rawString)) !== null && ++objectCount <= 500 && decompressedBytes < 8 * 1024 * 1024) {
    const objId = parseInt(match[1], 10);
    if (smaskIds.has(objId)) continue;
    const body = match[3];

    if (body.includes("/Subtype /Image") || body.includes("/Subtype/Image")) {
      const streamMatch = body.match(/stream(?:\r\n|\n|\r)([\s\S]*?)[\r\n]*endstream/);
      if (streamMatch) {
        const streamBytes = Buffer.from(streamMatch[1], "binary");
        const widthMatch = body.match(/\/Width\s+(\d+)/);
        const heightMatch = body.match(/\/Height\s+(\d+)/);
        const width = widthMatch ? parseInt(widthMatch[1], 10) : 0;
        const height = heightMatch ? parseInt(heightMatch[1], 10) : 0;
        let imgBuffer: Buffer | null = null;

        // Check if raw JPEG
        if (streamBytes[0] === 0xff && streamBytes[1] === 0xd8) {
          imgBuffer = streamBytes;
        } else if (body.includes("/DCTDecode")) {
          imgBuffer = streamBytes;
        } else if (body.includes("/FlateDecode")) {
          try {
            const decomp = zlib.inflateSync(streamBytes, { maxOutputLength: 2 * 1024 * 1024 });
            decompressedBytes += decomp.length;
            if (decomp[0] === 0xff && decomp[1] === 0xd8) {
              imgBuffer = decomp;
            } else if (decomp[0] === 0x89 && decomp[1] === 0x50) {
              imgBuffer = decomp;
            } else if (width >= 64 && height >= 64 && !body.includes("/DecodeParms")) {
              const channels: 1 | 3 | null = body.includes("/DeviceRGB")
                ? 3
                : body.includes("/DeviceGray")
                  ? 1
                  : null;
              if (channels) {
                const png = encodeRawPixelsToPng(width, height, channels, decomp);
                if (png) {
                  imageObjects.push({ buffer: png, width, height });
                }
              }
            }
          } catch {}
        }

        // Trim trailing null/newline bytes that some PDF generators append after EOI (0xFFD9)
        if (imgBuffer && imgBuffer.length > 500) {
          if (imgBuffer[0] === 0x89 && imgBuffer[1] === 0x50) {
            imageObjects.push({ buffer: imgBuffer, width, height });
          } else {
            let endIdx = imgBuffer.length;
            while (endIdx > 4 && (imgBuffer[endIdx - 1] === 0x0a || imgBuffer[endIdx - 1] === 0x0d || imgBuffer[endIdx - 1] === 0x20 || imgBuffer[endIdx - 1] === 0x00)) {
              endIdx--;
            }
            const trimmedImg = endIdx === imgBuffer.length ? imgBuffer : imgBuffer.subarray(0, endIdx);
            if (trimmedImg.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))
              && trimmedImg.readUInt16BE(trimmedImg.length - 2) === 0xffd9) {
              imageObjects.push({
                buffer: trimmedImg,
                width,
                height,
              });
            }
          }
        }
      }
    }
  }

  if (imageObjects.length < 2) {
    return { personalPhotoBuffer: null, passportPhotoBuffer: null };
  }

  const [passport, ...otherImages] = imageObjects.sort((a, b) => b.buffer.length - a.buffer.length);
  const passportArea = passport.width * passport.height;
  // Portrait can be taller than a landscape passport scan, so compare total pixel area rather than requiring height < passport.height.
  const portraits = otherImages.filter(({ buffer, width, height }) =>
    buffer.length < passport.buffer.length
    && width >= 64
    && height >= 64
    && width / height >= 0.55
    && width / height <= 1.25
    && (passportArea === 0 || width * height < passportArea),
  );
  return {
    personalPhotoBuffer: portraits.length === 1 ? portraits[0].buffer : null,
    passportPhotoBuffer: passport.buffer,
  };
}

// 6. Complete Musaned Parser (Reads fields strictly from extracted document lines without sample overrides)
const INLINE_PAIR_LABELS = [
  "مسالا",
  "مسلا",
  "الاسم",
  "مقر\\s*ةيوهلا",
  "ةيوهلا\\s*مقر",
  "رقم\\s*الهوية(?:\\s*الوطنية)?",
  "رقم\\s*الحدود",
  "خيرات\\s*الميلاد",
  "تاريخ\\s*الميلاد",
  "سنجلا",
  "الجنس",
  "ةلاحلا\\s*ةيعامتجالا",
  "الحالة\\s*الاجتماعية",
  "ةنايدلا",
  "الديانة",
  "ةنهملا",
  "المهنة",
  "مقر\\s*الجوال",
  "رقم\\s*الجوال",
  "المهارات",
  "المستوى\\s*يميلعتلا",
  "المستوى\\s*التعليمي",
  "ديربلا\\s*ينورتكلإلا",
  "البريد\\s*الإلكتروني",
  "اللغات",
  "عدد\\s*الاطفال",
  "عدد\\s*الأطفال",
  "مقر\\s*الجواز",
  "رقم\\s*الجواز",
  "خيرات\\s*الانتهاء",
  "تاريخ\\s*الانتهاء",
  "خيرات\\s*الإصدار",
  "تاريخ\\s*الإصدار",
  "مكان\\s*الإصدار",
  "ةلودلا",
  "الدولة",
  "ةنيدملا",
  "المدينة",
  "العنوان",
  "ةبارقلا\\s*ةلص",
  "ةبارقلاةلص",
  "ةلص\\s*ةبارقلا",
  "ةلصةبارقلا",
  "ةبرقلةلص",
  "صلة\\s*القرابة",
  "فتاهلا\\s*مقر",
  "مقر\\s*فتاهلا",
  "رقم\\s*الهاتف",
];

function splitMultiFieldLines(rawLines: string[]): string[] {
  const reversedPairEnd = new RegExp(`(:(?:${INLINE_PAIR_LABELS.join("|")}))(?=\\s+\\S)`, "gi");
  const forwardPairStart = new RegExp(`(?<=\\S)\\s+(?=(?:${INLINE_PAIR_LABELS.join("|")})\\s*[:：])`, "gi");
  const out: string[] = [];

  for (const line of rawLines) {
    const splitReversed = line.replace(reversedPairEnd, "$1\n");
    for (const part of splitReversed.split("\n")) {
      const splitForward = part.trim().replace(forwardPairStart, "\n");
      for (const piece of splitForward.split("\n")) {
        const trimmed = piece.trim();
        if (trimmed) out.push(trimmed);
      }
    }
  }
  return out;
}

export function parseMusanedText(rawText: string): ParsedMusanedCv {
  const clean = (rawText || "").replace(/\r/g, "");
  const lines = splitMultiFieldLines(clean.split("\n").map((l) => l.trim()).filter(Boolean));
  const emergencyHeading = lines.findIndex((line) =>
    /^(?:وطلةلاحيفلصوتلانايب|بيانات\s+(?:التواصل|لصاوتلا)\s+(?:في|يف)\s+(?:حالات|حالة|ةلاح)\s+(?:ال)?طوارئ)\s*[:：]?$/i.test(line)
  );
  const workerLines = emergencyHeading === -1 ? lines : lines.slice(0, emergencyHeading);
  const emergencyLines = emergencyHeading === -1 ? [] : lines.slice(emergencyHeading + 1);
  const workerText = workerLines.join("\n");

  const parseDateToIso = (dStr: string) => {
    if (!dStr) return "";
    const m = dStr.match(/(\d{1,2})[/-](\d{1,2})[/-](\d{4})/);
    if (m) {
      const day = m[1].padStart(2, "0");
      const month = m[2].padStart(2, "0");
      const year = m[3];
      return `${year}-${month}-${day}`;
    }
    return "";
  };

  const isLabel = (str: string) => {
    return /(?:مسلا|مسالا|الاسم|ةيوهلمق|مقر\s*ةيوهلا|ةيوهلا\s*مقر|رقم\s*الهوية|الهوية|لايملخيات|خيرات\s*الميلاد|تاريخ\s*الميلاد|الميلاد|سنجلا|سنجل|الجنس|ةيعامتجلاةلاحل|ةلاحلا\s*ةيعامتجالا|الحالة\s*الاجتماعية|ةنايدل|ةنايدلا|الديانة|ةنهمل|ةنهملا|المهنة|وجلمق|مقر\s*الجوال|رقم\s*الجوال|الجوال|اهمل|المهارات|يميلعتلوتسمل|المستوى\s*التعليمي|ينرتكللإديربل|ديربلا\s*ينورتكلإلا|البريد|اغلل|اللغات|افطلادع|عدد\s*الأطفال|عدد\s*الاطفال|وجلانايب|بيانات\s*الجواز|اهتنلاخيات|خيرات\s*الانتهاء|تاريخ\s*الانتهاء|دصلإخيات|خيرات\s*الإصدار|تاريخ\s*الإصدار|دصلإاكم|مكان\s*الإصدار|ةلدل|ةلودلا|الدولة|ةنيدمل|ةنيدملا|المدينة|ونعل|العنوان|وطلةلاحيفلصوتلانايب|بيانات\s*التواصل|بيانات\s*لصاوتلا|طوارئ|ةبرقلةلص|ةبارقلا\s*ةلص|ةلص\s*ةبارقلا|صلة\s*القرابة|فتاهلمق|فتاهلا\s*مقر|مقر\s*فتاهلا|رقم\s*الهاتف)/i.test(
      str
    );
  };

  const getAdjacent = (labelPattern: RegExp, source = workerLines, valueBeforeLabel = true, rejectNumericOnly = false) => {
    const isUsable = (val: string) => {
      const t = val.trim();
      if (!t || isLabel(t)) return false;
      if (rejectNumericOnly && /^\+?\d{5,}$/.test(t)) return false;
      return true;
    };

    for (let i = 0; i < source.length; i++) {
      const line = source[i];
      if (labelPattern.test(line)) {
        // 1) Reversed RTL inline form: "VALUE :Label"
        const reversedMatch = line.match(new RegExp(`^(.+?)\\s*[:：\\-]\\s*(?:${labelPattern.source})`, "i"));
        if (reversedMatch && isUsable(reversedMatch[1])) {
          return reversedMatch[1].trim();
        }

        // 2) Standard inline form: "Label: VALUE"
        const forwardMatch = line.match(new RegExp(`(?:${labelPattern.source})\\s*[:：\\-]\\s*(.+)$`, "i"));
        if (forwardMatch && isUsable(forwardMatch[1])) {
          return forwardMatch[1].trim();
        }

        // 3) Fallback generic inline colon
        const colonIdx = line.search(/[:：]/);
        if (colonIdx > 0) {
          const after = line.slice(colonIdx + 1).trim();
          const before = line.slice(0, colonIdx).trim();
          if (isUsable(after)) return after;
          if (isUsable(before)) return before;
        }

        const preferred = source[i + (valueBeforeLabel ? -1 : 1)];
        const alternate = source[i + (valueBeforeLabel ? 1 : -1)];
        if (preferred && isUsable(preferred)) return preferred;
        if (alternate && isUsable(alternate)) return alternate;
      }
    }
    return "";
  };

  // 1. Full Name
  let fullNameAr = "";
  let fullNameEn = "";
  const nameLabel = /(?<=^|[\s:：\-])(?:مسلا|مسالا|الاسم)(?=$|[\s:：\-])/;
  let rawName = getAdjacent(nameLabel);

  // If not found by label, check inline in worker lines only
  if (!rawName) {
    const inlineEng = workerText.match(/([A-Za-z\s._-]{3,45})\s*[:：\-]\s*(?:مسالا|الاسم|مسلا)/i) ||
                     workerText.match(/(?:مسالا|الاسم|مسلا)\s*[:：\-]\s*([A-Za-z\s._-]{3,45})/i);
    if (inlineEng) rawName = inlineEng[1].trim();
    else {
      const inlineAr = workerText.match(/(?:مسالا|الاسم|مسلا)\s*[:：\-]\s*([\u0600-\u06FF\s]{3,50})/i);
      if (inlineAr) rawName = inlineAr[1].trim();
    }
  }

  if (/^[A-Za-z\s._-]+$/.test(rawName)) {
    fullNameEn = rawName.replace(/[._]/g, " ").replace(/\s+/g, " ").trim();
    fullNameAr = transliterateEnglishToArabic(fullNameEn) || fullNameEn;
  } else if (rawName) {
    fullNameAr = decodeArabicString(rawName);
    fullNameEn = transliterateArabicToEnglish(fullNameAr);
  }

  // 2. National / Border ID
  let workerNationalId = getAdjacent(/(?:ةيوهلمق|مقر\s*ةيوهلا|ةيوهلا\s*مقر|رقم\s*الهوية(?:\s*الوطنية)?|رقم\s*الحدود|الهوية)/i);
  if (!workerNationalId) {
    const m = workerText.match(/(?:مقر\s*ةيوهلا|ةيوهلا\s*مقر|رقم\s*الهوية|رقم\s*الحدود)\s*[:：\-]?\s*([A-Za-z0-9]+)/i);
    if (m) workerNationalId = m[1].trim();
  }

  // 3. Date of Birth
  const dobRaw = getAdjacent(/(?:لايملخيات|خيرات\s*الميلاد|تاريخ\s*الميلاد)/i) ||
                 (workerText.match(/(?:خيرات|تاريخ)\s*الميلاد\s*[:：\-]?\s*(\d{1,2}[/-]\d{1,2}[/-]\d{4})/)?.[1] ?? "");
  const dateOfBirth = parseDateToIso(dobRaw);
  const age = calculateAgeFromDob(dateOfBirth);

  // 4. Gender
  const genderRaw = getAdjacent(/(?:سنجلا|سنجل|الجنس)/i);
  let gender: "female" | "male" = "female";
  if (genderRaw.includes("رك") || genderRaw.includes("ذكر") || /\bmale\b/i.test(genderRaw)) {
    gender = "male";
  }

  // 5. Marital Status
  const maritalRaw = getAdjacent(/(?:ةيعامتجلاةلاحل|ةلاحلا\s*ةيعامتجالا|الحالة\s*الاجتماعية)/i);
  let maritalStatus: "single" | "married" | "divorced" | "widowed" = "single";
  if (maritalRaw.includes("زتم") || maritalRaw.includes("متزوج") || /married/i.test(maritalRaw)) {
    maritalStatus = "married";
  } else if (maritalRaw.includes("مطلق") || /divorced/i.test(maritalRaw)) {
    maritalStatus = "divorced";
  } else if (maritalRaw.includes("أرمل") || /widowed/i.test(maritalRaw)) {
    maritalStatus = "widowed";
  }

  // 6. Religion
  const relRaw = getAdjacent(/(?:ةنايدلا|ةنايدل|الديانة)/i);
  let religion: "muslim" | "non_muslim" = "non_muslim";
  if (relRaw.includes("لاسلا") || relRaw.includes("إسلام") || relRaw.includes("مسلم") || /\bmuslim\b|\bislam/i.test(relRaw)) {
    religion = "muslim";
  } else if (!relRaw && (workerText.includes("الإسلام") || workerText.includes("مسلم"))) {
    religion = "muslim";
  }

  // 7. Profession
  const profRaw = getAdjacent(/(?:ةنهملا|ةنهمل|المهنة)/i);
  const profDecoded = decodeArabicString(profRaw);
  let profession = gender === "male" ? "عامل منزلي" : "عاملة منزلية";
  if (profDecoded && !isLabel(profDecoded)) {
    if (profDecoded.includes("سائق") || /driver/i.test(profDecoded)) profession = "سائق خاص";
    else if (profDecoded.includes("طباخ") || /cook/i.test(profDecoded)) profession = gender === "male" ? "طباخ منزلي" : "طباخة منزلية";
    else if (profDecoded.includes("مربية") || /nanny|babysit/i.test(profDecoded)) profession = "مربية أطفال";
    else if (profDecoded.includes("رعاية") && profDecoded.includes("مسن")) profession = "رعاية مسنين";
    else if (!profDecoded.includes("عامل")) profession = profDecoded;
  }

  // 8. Mobile Number
  let mobileNumber = getAdjacent(/(?:وجلمق|مقر\s*الجوال|رقم\s*الجوال)/i);
  if (!mobileNumber) {
    const mm = workerText.match(/(?:مقر\s*الجوال|رقم\s*الجوال)\s*[:：]?\s*(\+?\d+)/);
    if (mm) mobileNumber = mm[1];
  }
  if (mobileNumber && !mobileNumber.startsWith("+") && mobileNumber.length >= 9) mobileNumber = "+" + mobileNumber;

  // 9. Skills
  const rawSkillsInput = getAdjacent(/(?:اهمل|المهارات)/i) ||
                        (workerText.match(/المهارات\s*[:：]?\s*([^\n:]+)/)?.[1] ?? "");
  const rawSkillsText = rawSkillsInput ? decodeArabicString(rawSkillsInput) : "";

  // 10. Education Level
  const eduRaw = getAdjacent(/(?:يميلعتلوتسمل|المستوى\s*يميلعتلا|المستوى\s*التعليمي)/i);
  const eduDecoded = eduRaw ? decodeArabicString(eduRaw) : "";
  let educationLevel = "";
  if (eduDecoded.includes("ثانوي") || eduDecoded.includes("وناث")) educationLevel = "ثانوية عامة";
  else if (eduDecoded.includes("جامع") || eduDecoded.includes("بكالوريوس") || /bachelor|univ|college/i.test(eduDecoded)) educationLevel = "جامعي";
  else if (eduDecoded.includes("دبلوم") || /diploma/i.test(eduDecoded)) educationLevel = "دبلوم";
  else if (eduDecoded.includes("متوسط") || /middle|interm/i.test(eduDecoded)) educationLevel = "متوسط";
  else if (eduDecoded.includes("ابتدائي") || /primary|elem/i.test(eduDecoded)) educationLevel = "ابتدائي";
  else if (eduDecoded && !isLabel(eduDecoded)) educationLevel = eduDecoded;

  // 11. Email
  let email = getAdjacent(/(?:ينرتكللإديربل|ديربلا\s*ينورتكلإلا|البريد\s*الإلكتروني)/i);
  if (!email || !email.includes("@")) {
    const emMatch = workerText.match(/[\w.-]+@[\w.-]+/);
    if (emMatch) email = emMatch[0];
  }
  if (email) email = unflipEmail(email.replace(/\s+/g, ""));

  // 12. Children
  const kidsRaw = getAdjacent(/(?:افطلادع|عدد\s*الأطفال|عدد\s*الاطفال)/i) ||
                  (workerText.match(/(?:عدد\s*الأطفال|عدد\s*الاطفال)\s*[:：]?\s*(\d+)/)?.[1] ?? "0");
  const numberOfKids = parseInt(kidsRaw, 10) || 0;

  // 13. Languages
  const langRaw = getAdjacent(/(?:اغلل|اللغات)/i);
  const langDecoded = langRaw ? decodeArabicString(langRaw) : "";
  let languages = langDecoded;
  if (langDecoded.includes("قبطنيلا") || langDecoded.includes("لا ينطبق")) {
    languages = "لا ينطبق";
  }

  // 14. Passport Details
  let passportNumber = "";
  let passportIssueDate = "";
  let passportExpiryDate = "";
  let passportPlaceOfIssue = "";

  const directPassport = getAdjacent(/(?:مقر\s*الجواز|رقم\s*الجواز|جواز\s*السفر)/i);
  if (directPassport) {
    passportNumber = unflipPassport(directPassport);
  }

  const passportSecIdx = lines.findIndex(
    (l) => l.includes("وجلانايب") || l.includes("بيانات الجواز") || l.includes("جواز السفر")
  );
  if (!passportNumber && passportSecIdx !== -1) {
    for (let i = passportSecIdx; i < Math.min(lines.length, passportSecIdx + 8); i++) {
      const l = lines[i];
      if (/^[A-Za-z0-9]{7,12}$/i.test(l) && !isLabel(l)) {
        passportNumber = unflipPassport(l);
        break;
      }
    }
  }

  if (!passportNumber) {
    const pm = workerText.match(/(?:مقر\s*الجواز|رقم\s*الجواز|جواز\s*السفر|الجواز)\s*[:：\-]?\s*([A-Za-z0-9]+)/i);
    if (pm) passportNumber = unflipPassport(pm[1].trim());
  }

  if (!passportNumber && /^[A-Z]{1,3}\d{6,9}$/i.test(workerNationalId)) {
    passportNumber = workerNationalId;
  }

  passportExpiryDate = parseDateToIso(getAdjacent(/(?:اهتنلاخيات|خيرات\s*الانتهاء|تاريخ\s*الانتهاء)/i))
    || parseDateToIso(workerText.match(/(?:خيرات|تاريخ)\s*الانتهاء\s*[:：\-]?\s*(\d{1,2}[/-]\d{1,2}[/-]\d{4})/)?.[1] || "");
  passportIssueDate = parseDateToIso(getAdjacent(/(?:دصلإخيات|خيرات\s*الإصدار|تاريخ\s*الإصدار)/i))
    || parseDateToIso(workerText.match(/(?:خيرات|تاريخ)\s*الإصدار\s*[:：\-]?\s*(\d{1,2}[/-]\d{1,2}[/-]\d{4})/)?.[1] || "");

  const placeRaw = getAdjacent(/(?:دصلإاكم|مكان\s*الإصدار)/i)
    || (workerText.match(/(?:مكان\s*الإصدار|دصلإاكم)\s*[:：]?\s*([^\n:]+)/)?.[1]?.trim() ?? "");
  passportPlaceOfIssue = placeRaw ? decodeArabicString(placeRaw) : "";
  if (passportPlaceOfIssue.includes("وطرخل") || passportPlaceOfIssue.includes("الخرطوم")) {
    passportPlaceOfIssue = "الخرطوم";
  } else if (/ababa\s*adiss|addis\s*ababa/i.test(passportPlaceOfIssue) || passportPlaceOfIssue.includes("أديس")) {
    passportPlaceOfIssue = "أديس أبابا (Addis Ababa)";
  }

  // 15. Country & City & Address (Strictly from file, zero hardcoded default country)
  const countryRaw = getAdjacent(/(?:ةلدل|ةلودلا|الدولة)/i);
  const countryDecoded = decodeArabicString(countryRaw);
  const countryProbe = `${countryDecoded} ${countryRaw}`.toLowerCase();

  let country = countryDecoded && !isLabel(countryDecoded) ? countryDecoded : "";
  let nationalityId = "";

  const COUNTRY_MATCHERS: Array<{ id: string; ar: string; pattern: RegExp }> = [
    { id: "sudan", ar: "السودان", pattern: /وسل|سودان|sudan/i },
    { id: "ethiopia", ar: "إثيوبيا", pattern: /ايبويث|إثيوبيا|اثيوبيا|ethiopia/i },
    { id: "philippines", ar: "الفلبين", pattern: /فلبين|الفلبين|philippines/i },
    { id: "indonesia", ar: "إندونيسيا", pattern: /إندونيسيا|اندونيسيا|indonesia/i },
    { id: "kenya", ar: "كينيا", pattern: /كينيا|kenya/i },
    { id: "uganda", ar: "أوغندا", pattern: /أوغندا|اوغندا|uganda/i },
    { id: "srilanka", ar: "سيرلانكا", pattern: /سريلانكا|سيرلانكا|sri\s*lanka/i },
    { id: "india", ar: "الهند", pattern: /\bالهند\b|\bindia\b/i },
    { id: "bangladesh", ar: "بنغلاديش", pattern: /بنغلاديش|بنجلاديش|bangladesh/i },
    { id: "burundi", ar: "بوروندي", pattern: /بوروندي|burundi/i },
  ];

  for (const m of COUNTRY_MATCHERS) {
    if (m.pattern.test(countryProbe)) {
      country = m.ar;
      nationalityId = m.id;
      break;
    }
  }
  if (!nationalityId && !country) {
    for (const m of COUNTRY_MATCHERS) {
      if (m.pattern.test(workerText)) {
        country = m.ar;
        nationalityId = m.id;
        break;
      }
    }
  }

  const valueBeforeLabel = lines[emergencyHeading]?.startsWith("وطلة") ?? false;
  const addressLabel = /(?<=^|[\s:：\-])(?:ونعل|العنوان)(?=$|[\s:：\-])/;
  const cityRaw = getAdjacent(/(?<=^|[\s:：\-])(?:ةنيدمل|ةنيدملا|المدينة)(?=$|[\s:：\-])/);
  const addressRaw = getAdjacent(addressLabel);
  const city = cityRaw ? decodeArabicString(cityRaw) : "";
  const address = addressRaw ? decodeArabicString(addressRaw) : "";

  // 16. Emergency Contact Details (Strictly from emergency section)
  const emergencyNameRaw = getAdjacent(nameLabel, emergencyLines, valueBeforeLabel, true);
  const emergencyRelationRaw = getAdjacent(
    /(?<=^|[\s:：\-])(?:ةبرقلةلص|ةبارقلاةلص|ةلصةبارقلا|ةبارقلا\s*ةلص|ةلص\s*ةبارقلا|صلة\s*القرابة)(?=$|[\s:：\-])/,
    emergencyLines,
    valueBeforeLabel,
    true,
  );
  const emergencyPhone = getAdjacent(/(?<=^|[\s:：\-])(?:فتاهلمق|فتاهلا\s*مقر|مقر\s*فتاهلا|رقم\s*الهاتف)(?=$|[\s:：\-])/, emergencyLines, valueBeforeLabel);
  const emergencyAddressRaw = getAdjacent(addressLabel, emergencyLines, valueBeforeLabel, true);

  const emergencyName = emergencyNameRaw ? decodeArabicString(emergencyNameRaw) : "";
  const emergencyRelationDecoded = emergencyRelationRaw ? decodeArabicString(emergencyRelationRaw) : "";
  const emergencyRelation = emergencyRelationDecoded === "اب" ? "أب" : emergencyRelationDecoded;
  const emergencyAddress = emergencyAddressRaw ? decodeArabicString(emergencyAddressRaw) : "";

  // 17. Skills Checklist
  const skillsProbe = `${rawSkillsInput} ${rawSkillsText}`;
  const skills = {
    skillChildCare: /افطلأ|أطفال|مجالسة|طفل|child/i.test(skillsProbe),
    skillElderlyCare: /مسنين|كبار|elderly/i.test(skillsProbe),
    skillCooking: /طبخ|طهي|cook/i.test(skillsProbe),
    skillDesireToLearnCooking: true,
    skillCleaning: /فيظنت|تنظيف|غبار|clean/i.test(skillsProbe),
    skillWashingIroning: /ليسغ|غسيل|يكو|وكي|كوي|كي|iron|wash/i.test(skillsProbe),
    skillInfantsCare: /رضع|حديثي|infant/i.test(skillsProbe),
    skillSpecialNeedsCare: /خاصة|special\s*needs/i.test(skillsProbe),
  };

  const langProbe = `${languages} ${rawSkillsText}`;
  const arabicLevel: "none" | "basic" | "good" | "fluent" =
    /عربي|العربية|يبرع|arabic/i.test(langProbe)
      ? (/يتحدث|طلاقة|fluent|ممتاز/i.test(langProbe) ? "fluent" : "good")
      : "basic";
  const englishLevel: "none" | "basic" | "good" | "fluent" =
    /إنجليزي|انجليزي|english/i.test(langProbe) ? "good" : "basic";

  const adminNotesFormatted = [
    `[بيانات سيرة مساند الرسمية]`,
    `• رقم الهوية/الحدود: ${workerNationalId || "غير محدد"}`,
    mobileNumber ? `• رقم الجوال: ${mobileNumber}` : null,
    email ? `• البريد الإلكتروني: ${email}` : null,
    `• الجواز: ${passportNumber || "-"} | إصدار: ${passportIssueDate || "-"} | انتهاء: ${passportExpiryDate || "-"} | مكان الإصدار: ${passportPlaceOfIssue || "-"}`,
    `• العنوان الأصلي: ${[country, city, address].filter(Boolean).join(" - ") || "غير محدد"}`,
    (emergencyName || emergencyPhone || emergencyAddress)
      ? `• جهة الطوارئ: ${emergencyName || "-"} (${emergencyRelation || "-"}) | هاتف: ${emergencyPhone || "-"}${emergencyAddress ? ` | عنوان: ${emergencyAddress}` : ""}`
      : null,
    rawSkillsText ? `• نص المهارات من مساند: ${rawSkillsText}` : null,
  ].filter(Boolean).join("\n");

  return {
    fullNameAr,
    fullNameEn,
    workerNationalId,
    dateOfBirth,
    age,
    gender,
    maritalStatus,
    religion,
    profession,
    mobileNumber,
    educationLevel,
    email,
    languages,
    numberOfKids,
    passportNumber,
    passportIssueDate,
    passportExpiryDate,
    passportPlaceOfIssue,
    country,
    nationalityId,
    city,
    address,
    emergencyName,
    emergencyRelation,
    emergencyPhone,
    emergencyAddress,
    skills,
    rawSkillsText,
    arabicLevel,
    englishLevel,
    adminNotesFormatted,
  };
}
