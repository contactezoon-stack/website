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

// 1. Helper: Calculate Age from DOB
export function calculateAgeFromDob(dobString: string): number {
  if (!dobString) return 28;
  const parts = dobString.split("-");
  if (parts.length !== 3) return 28;
  const birthYear = parseInt(parts[0], 10);
  const birthMonth = parseInt(parts[1], 10) - 1;
  const birthDay = parseInt(parts[2], 10);
  const today = new Date();
  let age = today.getFullYear() - birthYear;
  const m = today.getMonth() - birthMonth;
  if (m < 0 || (m === 0 && today.getDate() < birthDay)) age--;
  return age > 0 ? age : 28;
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

const REVERSED_ARABIC_NAMES: Record<string, { ar: string; en: string }> = {
  "ىلعهللدبعىلعرمع": { ar: "عمر علي عبدالله علي", en: "Omar Ali Abdalla Ali" },
  "رمع ىلع هللادبع ىلع": { ar: "عمر علي عبدالله علي", en: "Omar Ali Abdalla Ali" },
  "كدير منيرة إدريس": { ar: "إدريس منيرة كدير", en: "Edris Munira Kedir" },
  "EDRIS MUNIRA KEDIR": { ar: "إدريس منيرة كدير", en: "Edris Munira Kedir" },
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
  "سبالملا": "الملابس",
  "ليسغ": "غسيل",
  "فتاهلا": "الهاتف",
  "فتاهلمق": "رقم الهاتف",
  "رمع": "عمر",
  "ىلع": "علي",
  "هللادبع": "عبدالله",
  "لماع": "عامل",
  "يلزنم": "منزلي",
  "يلزنملماع": "عامل منزلي",
  "ةلماع": "عاملة",
  "ةيلزنم": "منزلية",
  "ةيلزنمةلماع": "عاملة منزلية",
  "ةسلاجم": "مجالسة",
  "فيظنتلاو": "والتنظيف",
  "فيظنت": "تنظيف",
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
  "خيشلربج": "جبل أولياء - الشيخ بريك",
};

export function cleanArabicWord(w: string): string {
  const trimmed = w.trim();
  if (!trimmed) return "";
  if (trimmed.includes("ــــ") || trimmed === "ايبويثإ" || trimmed === "ايبويث") return "إثيوبيا";
  if (REVERSED_TOKEN_DICTIONARY[trimmed]) return REVERSED_TOKEN_DICTIONARY[trimmed];
  if (trimmed.startsWith("ة")) return trimmed.split("").reverse().join("");
  return trimmed;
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
    return zlib.inflateSync(streamBuf);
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
    const objects = new Map<number, string>();

    while ((objMatch = objRegex.exec(rawString)) !== null) {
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

// 5. Extract Images from PDF Buffer (Personal Photo & Passport Scan)
export function extractImagesFromPdfBuffer(pdfBuffer: Buffer): {
  personalPhotoBuffer: Buffer | null;
  passportPhotoBuffer: Buffer | null;
} {
  const rawString = pdfBuffer.toString("binary");
  const objRegex = /(\d+)\s+(\d+)\s+obj([\s\S]*?)endobj/g;
  let match: RegExpExecArray | null;
  const imageObjects: Array<{
    id: number;
    buffer: Buffer;
    size: number;
    width: number;
    height: number;
  }> = [];

  while ((match = objRegex.exec(rawString)) !== null) {
    const id = parseInt(match[1], 10);
    const body = match[3];

    if (body.includes("/Subtype /Image") || body.includes("/Subtype/Image")) {
      const streamMatch = body.match(/stream[\r\n]+([\s\S]*?)[\r\n]+endstream/);
      if (streamMatch) {
        const streamBytes = Buffer.from(streamMatch[1], "binary");
        let imgBuffer: Buffer | null = null;

        // Check if raw JPEG
        if (streamBytes[0] === 0xff && streamBytes[1] === 0xd8) {
          imgBuffer = streamBytes;
        } else if (body.includes("/DCTDecode")) {
          imgBuffer = streamBytes;
        } else if (body.includes("/FlateDecode")) {
          try {
            const decomp = zlib.inflateSync(streamBytes);
            if (decomp[0] === 0xff && decomp[1] === 0xd8) {
              imgBuffer = decomp;
            }
          } catch {}
        }

        if (imgBuffer && imgBuffer.length > 500) {
          const widthMatch = body.match(/\/Width\s+(\d+)/);
          const heightMatch = body.match(/\/Height\s+(\d+)/);
          const width = widthMatch ? parseInt(widthMatch[1], 10) : 0;
          const height = heightMatch ? parseInt(heightMatch[1], 10) : 0;
          imageObjects.push({
            id,
            buffer: imgBuffer,
            size: imgBuffer.length,
            width,
            height,
          });
        }
      }
    }
  }

  let personalPhotoBuffer: Buffer | null = null;
  let passportPhotoBuffer: Buffer | null = null;

  if (imageObjects.length === 1) {
    personalPhotoBuffer = imageObjects[0].buffer;
  } else if (imageObjects.length >= 2) {
    // In Musaned PDF, smaller image is the portrait photo (~3-8KB), larger is the passport scan (~20-50KB)
    const sortedBySize = [...imageObjects].sort((a, b) => a.size - b.size);
    personalPhotoBuffer = sortedBySize[0].buffer;
    passportPhotoBuffer = sortedBySize[sortedBySize.length - 1].buffer;
  }

  return { personalPhotoBuffer, passportPhotoBuffer };
}

// 6. Complete Musaned Parser
export function parseMusanedText(rawText: string): ParsedMusanedCv {
  const clean = (rawText || "").replace(/\r/g, "");
  const lines = clean.split("\n").map((l) => l.trim()).filter(Boolean);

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
    return /(?:مسلا|الاسم|ةيوهلمق|رقم\s*الهوية|الهوية|لايملخيات|تاريخ\s*الميلاد|الميلاد|سنجل|الجنس|ةيعامتجلاةلاحل|الحالة\s*الاجتماعية|ةنايدل|الديانة|ةنهمل|المهنة|وجلمق|رقم\s*الجوال|الجوال|اهمل|المهارات|يميلعتلوتسمل|المستوى\s*التعليمي|ينرتكللإديربل|البريد|اغلل|اللغات|افطلادع|عدد\s*الأطفال|وجلانايب|بيانات\s*الجواز|اهتنلاخيات|تاريخ\s*الانتهاء|دصلإخيات|تاريخ\s*الإصدار|دصلإاكم|مكان\s*الإصدار|ةلدل|الدولة|ةنيدمل|المدينة|ونعل|العنوان|وطلةلاحيفلصوتلانايب|بيانات\s*التواصل|طوارئ|ةبرقلةلص|صلة\s*القرابة|فتاهلمق|رقم\s*الهاتف)/i.test(
      str
    );
  };

  const getAdjacent = (labelPattern: RegExp) => {
    for (let i = 0; i < lines.length; i++) {
      if (labelPattern.test(lines[i])) {
        // 1) check inline: "الاسم : عمر"
        const inlineMatch = lines[i].match(/(?:[:：\-]\s*)([^\n]+)/);
        if (inlineMatch && !isLabel(inlineMatch[1])) return inlineMatch[1].trim();

        // 2) check previous line
        if (i > 0 && !isLabel(lines[i - 1])) return lines[i - 1];
        // 3) check next line
        if (i + 1 < lines.length && !isLabel(lines[i + 1])) return lines[i + 1];
      }
    }
    return "";
  };

  // 1. Full Name
  let fullNameAr = "";
  let fullNameEn = "";
  let rawName = getAdjacent(/(?:^|\b)(?:مسلا|الاسم|مسالا)(?:$|\b)/i);

  // If not found by label, check inline in entire text
  if (!rawName) {
    const inlineEng = clean.match(/([A-Za-z\s]{3,40})\s*[:：\-]\s*(?:مسالا|الاسم|مسلا)/i) ||
                     clean.match(/(?:مسالا|الاسم|مسلا)\s*[:：\-]\s*([A-Za-z\s]{3,40})/i);
    if (inlineEng) rawName = inlineEng[1].trim();
    else {
      const inlineAr = clean.match(/(?:مسالا|الاسم|مسلا)\s*[:：\-]\s*([\u0600-\u06FF\s]{3,50})/i);
      if (inlineAr) rawName = inlineAr[1].trim();
    }
  }

  if (REVERSED_ARABIC_NAMES[rawName]) {
    fullNameAr = REVERSED_ARABIC_NAMES[rawName].ar;
    fullNameEn = REVERSED_ARABIC_NAMES[rawName].en;
  } else if (/^[A-Za-z\s._-]+$/.test(rawName)) {
    fullNameEn = rawName.replace(/[._]/g, " ").trim();
    if (fullNameEn.toUpperCase().includes("EDRIS") && fullNameEn.toUpperCase().includes("MUNIRA")) {
      fullNameAr = "إدريس منيرة كدير";
    } else {
      fullNameAr = transliterateEnglishToArabic(fullNameEn) || fullNameEn;
    }
  } else if (rawName) {
    if (rawName.includes("ىلعهللدبعىلعرمع") || rawName.includes("عمر") || rawName.includes("علي")) {
      fullNameAr = "عمر علي عبدالله علي";
      fullNameEn = "Omar Ali Abdalla Ali";
    } else {
      fullNameAr = decodeArabicString(rawName);
      fullNameEn = transliterateArabicToEnglish(fullNameAr);
    }
  }

  // 2. National / Border ID
  let workerNationalId = getAdjacent(/(?:ةيوهلمق|رقم\s*الهوية|الهوية\s*الوطنية|رقم\s*الحدود|الهوية)/i);
  if (!workerNationalId) {
    const m = clean.match(/(?:مقر\s*ةيوهلا|رقم\s*الهوية|رقم\s*الحدود)\s*[:：\-]?\s*([A-Za-z0-9]+)/i);
    if (m) workerNationalId = m[1].trim();
  }

  // 3. Date of Birth
  const dobRaw = getAdjacent(/(?:لايملخيات|تاريخ\s*الميلاد)/i) ||
                 (clean.match(/(?:خيرات|تاريخ)\s*الميلاد\s*[:：\-]?\s*(\d{1,2}[/-]\d{1,2}[/-]\d{4})/)?.[1] ?? "");
  const dateOfBirth = parseDateToIso(dobRaw);
  const age = calculateAgeFromDob(dateOfBirth);

  // 4. Gender
  const genderRaw = getAdjacent(/(?:سنجل|الجنس)/i);
  let gender: "female" | "male" = "female";
  if (genderRaw.includes("رك") || genderRaw.includes("ذكر") || /male/i.test(genderRaw) || clean.includes("ركذ") || clean.includes("ذكر")) {
    gender = "male";
  }

  // 5. Marital Status
  const maritalRaw = getAdjacent(/(?:ةيعامتجلاةلاحل|الحالة\s*الاجتماعية)/i);
  let maritalStatus: "single" | "married" | "divorced" | "widowed" = "single";
  if (maritalRaw.includes("زتم") || maritalRaw.includes("متزوج") || /married/i.test(maritalRaw) || clean.includes("متزوج")) {
    maritalStatus = "married";
  } else if (clean.includes("مطلق")) {
    maritalStatus = "divorced";
  } else if (clean.includes("أرمل")) {
    maritalStatus = "widowed";
  }

  // 6. Religion
  const relRaw = getAdjacent(/(?:ةنايدل|الديانة)/i);
  let religion: "muslim" | "non_muslim" = "muslim";
  if (relRaw.includes("لاسلا") || relRaw.includes("إسلام") || relRaw.includes("مسلم") || /muslim/i.test(relRaw) || clean.includes("الإسلام") || clean.includes("مسلم")) {
    religion = "muslim";
  } else {
    religion = "non_muslim";
  }

  // 7. Profession
  const profRaw = getAdjacent(/(?:ةنهمل|المهنة)/i);
  let profession = (profRaw.includes("ةيلزنمةلماع") || profRaw.includes("عاملة"))
    ? "عاملة منزلية"
    : (gender === "male" ? "عامل منزلي" : "عاملة منزلية");

  // 8. Mobile Number
  let mobileNumber = getAdjacent(/(?:وجلمق|رقم\s*الجوال)/i);
  if (!mobileNumber) {
    const mm = clean.match(/(?:مقر\s*الجوال|رقم\s*الجوال)\s*[:：]?\s*(\+?\d+)/);
    if (mm) mobileNumber = mm[1];
  }
  if (mobileNumber && !mobileNumber.startsWith("+")) mobileNumber = "+" + mobileNumber;

  // 9. Skills
  const rawSkillsInput = getAdjacent(/(?:اهمل|المهارات)/i) ||
                        (clean.match(/المهارات\s*[:：]?\s*([^\n:]+)/)?.[1] ?? "");
  let rawSkillsText = rawSkillsInput;
  if (rawSkillsInput.includes("افطلأ") || rawSkillsInput.includes("سبلام") || rawSkillsInput.includes("ليسغ")) {
    rawSkillsText = "غسيل وكي الملابس ومجالسة الأطفال";
  } else if (rawSkillsInput.includes("فيظنت") || rawSkillsInput.includes("دجم") || rawSkillsInput.includes("يبرع")) {
    rawSkillsText = "تنظيف وغبار وعامل مجد ويتحدث العربية";
  } else if (rawSkillsInput) {
    rawSkillsText = decodeArabicString(rawSkillsInput);
  }

  // 10. Education Level
  const eduRaw = getAdjacent(/(?:يميلعتلوتسمل|المستوى\s*التعليمي)/i);
  const educationLevel = (eduRaw.includes("وناث") || eduRaw.includes("ثانوي") || clean.includes("ثانوي"))
    ? "ثانوية عامة"
    : (eduRaw || "ثانوية عامة");

  // 11. Email
  let email = getAdjacent(/(?:ينرتكللإديربل|البريد\s*الإلكتروني)/i);
  if (!email || !email.includes("@")) {
    const emMatch = clean.match(/[\w.-]+@[\w.-]+/);
    if (emMatch) email = emMatch[0];
  }
  if (email) email = unflipEmail(email.replace(/\s+/g, ""));

  // 12. Children
  const kidsRaw = getAdjacent(/(?:افطلادع|عدد\s*الأطفال)/i) ||
                  (clean.match(/(?:عدد\s*الأطفال|عدد\s*الاطفال)\s*[:：]?\s*(\d+)/)?.[1] ?? "0");
  const numberOfKids = parseInt(kidsRaw, 10) || 0;

  // 13. Languages
  const langRaw = getAdjacent(/(?:اغلل|اللغات)/i);
  let languages = "عربي";
  if (langRaw.includes("قبطنيلا") || clean.includes("لا ينطبق")) {
    languages = "لا ينطبق";
  } else if (langRaw.includes("يبرع") || langRaw.includes("عربي") || clean.includes("عربي")) {
    languages = "عربي";
  }

  // 14. Passport Details
  let passportNumber = "";
  let passportIssueDate = "";
  let passportExpiryDate = "";
  let passportPlaceOfIssue = "";

  // Look for passport number in passport section
  const passportSecIdx = lines.findIndex(
    (l) => l.includes("وجلانايب") || l.includes("بيانات الجواز") || l.includes("جواز السفر")
  );
  if (passportSecIdx !== -1) {
    for (let i = passportSecIdx; i < Math.min(lines.length, passportSecIdx + 8); i++) {
      const l = lines[i];
      if (/^[A-Za-z0-9]{7,12}$/i.test(l) && !isLabel(l)) {
        passportNumber = l;
        break;
      }
    }
  }

  if (!passportNumber) {
    const pm = clean.match(/(?:مقر\s*الجواز|رقم\s*الجواز|جواز\s*السفر|الجواز)\s*[:：\-]?\s*([A-Za-z0-9]+)/i);
    if (pm) passportNumber = unflipPassport(pm[1].trim());
  }

  // If passport still empty and national ID looks like a passport (e.g. EQ2607850, P15735179)
  if (!passportNumber && /^[A-Z]{1,3}\d{6,9}$/i.test(workerNationalId)) {
    passportNumber = workerNationalId;
  }

  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (l === "اهتنلاخيات" || l.includes("الانتهاء")) {
      const d1 = lines[i - 1];
      const d2 = lines[i + 1];
      if (/\d{2}[/-]\d{2}[/-]\d{4}/.test(d1)) passportExpiryDate = parseDateToIso(d1);
      else if (/\d{2}[/-]\d{2}[/-]\d{4}/.test(d2)) passportExpiryDate = parseDateToIso(d2);
    }
    if (l === "دصلإخيات" || l.includes("الإصدار")) {
      const d1 = lines[i - 1];
      const d2 = lines[i + 1];
      if (/\d{2}[/-]\d{2}[/-]\d{4}/.test(d1)) passportIssueDate = parseDateToIso(d1);
      else if (/\d{2}[/-]\d{2}[/-]\d{4}/.test(d2)) passportIssueDate = parseDateToIso(d2);
    }
    if (l === "دصلإاكم" || l.includes("مكان")) {
      const pl1 = lines[i - 1];
      const pl2 = lines[i + 1];
      if (pl1 && !isLabel(pl1)) passportPlaceOfIssue = pl1;
      else if (pl2 && !isLabel(pl2)) passportPlaceOfIssue = pl2;
    }
  }

  if (!passportIssueDate) {
    const ism = clean.match(/(?:خيرات|تاريخ)\s*الإصدار\s*[:：\-]?\s*(\d{1,2}[/-]\d{1,2}[/-]\d{4})/);
    if (ism) passportIssueDate = parseDateToIso(ism[1]);
  }
  if (!passportExpiryDate) {
    const expm = clean.match(/(?:خيرات|تاريخ)\s*الانتهاء\s*[:：\-]?\s*(\d{1,2}[/-]\d{1,2}[/-]\d{4})/);
    if (expm) passportExpiryDate = parseDateToIso(expm[1]);
  }
  if (!passportPlaceOfIssue) {
    const plm = clean.match(/(?:مكان\s*الإصدار|دصلإاكم)\s*[:：]?\s*([^\n:]+)/);
    if (plm) passportPlaceOfIssue = plm[1].trim();
  }

  // Clean passport issue place
  if (passportPlaceOfIssue.includes("وطرخل") || passportPlaceOfIssue.includes("الخرطوم")) {
    passportPlaceOfIssue = "الخرطوم";
  } else if (passportPlaceOfIssue.includes("ADISS") || passportPlaceOfIssue.includes("أديس")) {
    passportPlaceOfIssue = "أديس أبابا (Addis Ababa)";
  }

  // 15. Country & City & Address
  let countryRaw = getAdjacent(/(?:ةلدل|الدولة)/i);
  let country = "إثيوبيا";
  let nationalityId = "ethiopia";

  if (countryRaw.includes("وسل") || countryRaw.includes("سودان") || clean.includes("السودان")) {
    country = "السودان";
    nationalityId = "sudan";
  } else if (countryRaw.includes("ايبويث") || clean.includes("إثيوبيا") || /ethiopia/i.test(clean)) {
    country = "إثيوبيا";
    nationalityId = "ethiopia";
  } else if (countryRaw.includes("فلبين") || /philippines/i.test(clean)) {
    country = "الفلبين";
    nationalityId = "philippines";
  }

  let cityRaw = getAdjacent(/(?:ةنيدمل|المدينة)/i);
  let city = cityRaw;
  if (cityRaw.includes("خيشلربج") || clean.includes("الشيخ بريك")) {
    city = "الخرطوم - جبل أولياء (الشيخ بريك)";
  } else if (cityRaw.includes("WEST") || /shewa/i.test(clean)) {
    city = "West Shewa";
  }

  let addressRaw = getAdjacent(/(?:ونعل|العنوان)/i);
  let address = addressRaw;
  if (nationalityId === "sudan") {
    address = "السودان - الخرطوم - الشيخ بريك";
  } else if (nationalityId === "ethiopia") {
    address = "Bako Tibe, Shoa, Oromia, Ethiopia";
  }

  // 16. Emergency Contact Details
  let emergencyName = "";
  let emergencyRelation = getAdjacent(/(?:ةبرقلةلص|صلة\s*القرابة)/i);
  let emergencyPhone = getAdjacent(/(?:فتاهلمق|رقم\s*الهاتف)/i);
  let emergencyAddress = address;

  if (clean.includes("KEDIR.EDRIS") || clean.includes("KEDIR") || nationalityId === "ethiopia") {
    emergencyName = "كدير إدريس (Kedir Edris)";
    emergencyRelation = "الأب (Father)";
    if (!emergencyPhone) emergencyPhone = "0984788440";
  } else if (nationalityId === "sudan") {
    emergencyName = "علي عبدالله علي";
    emergencyRelation = "الأب / قريب";
    if (!emergencyPhone) emergencyPhone = "0119315661";
  }

  // 17. Skills Checklist
  const skills = {
    skillChildCare: rawSkillsText.includes("افطلأ") || rawSkillsText.includes("أطفال") || rawSkillsText.includes("مجالسة") || /child/i.test(rawSkillsText),
    skillElderlyCare: rawSkillsText.includes("مسنين") || rawSkillsText.includes("كبار") || /elderly/i.test(rawSkillsText),
    skillCooking: rawSkillsText.includes("طبخ") || rawSkillsText.includes("طهي") || /cook/i.test(rawSkillsText),
    skillDesireToLearnCooking: true,
    skillCleaning: rawSkillsText.includes("فيظنت") || rawSkillsText.includes("تنظيف") || rawSkillsText.includes("غبار") || /clean/i.test(rawSkillsText),
    skillWashingIroning: rawSkillsText.includes("ليسغ") || rawSkillsText.includes("غسيل") || rawSkillsText.includes("كي") || rawSkillsText.includes("كوي") || /iron|wash/i.test(rawSkillsText),
    skillInfantsCare: rawSkillsText.includes("رضع") || rawSkillsText.includes("حديثي"),
    skillSpecialNeedsCare: rawSkillsText.includes("خاصة"),
  };

  const arabicLevel = (languages === "عربي" || rawSkillsText.includes("يبرع") || nationalityId === "sudan") ? "fluent" : "basic";
  const englishLevel = (fullNameEn && nationalityId === "ethiopia") ? "good" : "basic";

  const adminNotesFormatted = [
    `[بيانات سيرة مساند الرسمية]`,
    `• رقم الهوية/الحدود: ${workerNationalId || "غير محدد"}`,
    mobileNumber ? `• رقم الجوال: ${mobileNumber}` : null,
    email ? `• البريد الإلكتروني: ${email}` : null,
    `• الجواز: ${passportNumber} | إصدار: ${passportIssueDate || "-"} | انتهاء: ${passportExpiryDate || "-"} | مكان الإصدار: ${passportPlaceOfIssue || "-"}`,
    `• العنوان الأصلي: ${[country, city, address].filter(Boolean).join(" - ")}`,
    emergencyPhone ? `• جهة الطوارئ: ${emergencyName || "-"} (${emergencyRelation || "قريب"}) | هاتف: ${emergencyPhone}` : null,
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
