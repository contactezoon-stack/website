/**
 * Utility to transliterate Arabic person names into proper English representation
 */

const KNOWN_EXACT_NAMES: Record<string, string> = {
  "احمد ابو القمبز": "Ahmed Abu Al-Qumbuz",
  "أحمد أبو القمبز": "Ahmed Abu Al-Qumbuz",
  "احمد القمبز": "Ahmed Al-Qumbuz",
  "أحمد القمبز": "Ahmed Al-Qumbuz",
  "أبو القمبز": "Abu Al-Qumbuz",
  "طارق": "Tariq",
  "احمد": "Ahmed",
  "أحمد": "Ahmed",
  "أحمد علي": "Ahmed Ali",
  "احمد علي": "Ahmed Ali",
  "محمد": "Mohammed",
  "أ. محمد": "Mr. Mohammed",
  "محمود": "Mahmoud",
  "علي": "Ali",
  "خالد": "Khaled",
  "أ. خالد": "Mr. Khaled",
  "سارة": "Sarah",
  "نورة": "Noura",
  "فاطمة": "Fatima",
  "مريم": "Maryam",
  "عبدالله": "Abdullah",
  "عبد الله": "Abdullah",
  "عبدالرحمن": "Abdulrahman",
  "عبد الرحمن": "Abdulrahman",
  "عمر": "Omar",
  "عثمان": "Othman",
  "سلطان": "Sultan",
  "فهد": "Fahad",
  "فيصل": "Faisal",
  "سعود": "Saud",
  "ناصر": "Nasser",
  "يوسف": "Youssef",
  "إبراهيم": "Ibrahim",
  "ابراهيم": "Ibrahim",
  "أ. علا": "Ms. Ola",
  "علا": "Ola",
  "أ. خديجة": "Ms. Khadijah",
  "خديجة": "Khadijah",
  "أ. عويض": "Mr. Owaid",
  "عويض": "Owaid",
  "أ. عبدالله": "Mr. Abdullah",
  "شايع": "Shayea",
  "منيرة": "Munira",
  "ريم": "Reem",
};

const CHAR_MAP: Record<string, string> = {
  "أ": "A", "إ": "E", "آ": "A", "ا": "A",
  "ب": "B", "ت": "T", "ث": "Th", "ج": "J",
  "ح": "H", "خ": "Kh", "د": "D", "ذ": "Dh",
  "ر": "R", "ز": "Z", "س": "S", "ش": "Sh",
  "ص": "S", "ض": "D", "ط": "T", "ظ": "Z",
  "ع": "A", "غ": "Gh", "ف": "F", "ق": "Q",
  "ك": "K", "ل": "L", "م": "M", "ن": "N",
  "ه": "H", "و": "W", "ي": "Y", "ى": "A",
  "ة": "ah", "ء": "", "ئ": "Y", "ؤ": "W",
  "ً": "", "ٌ": "", "ٍ": "", "َ": "a", "ُ": "u", "ِ": "i", "ّ": "", "ْ": "",
};

export function transliterateArabicNameToEn(arName?: string | null): string {
  if (!arName) return "";
  const trimmed = arName.trim().replace(/\s+/g, " ");

  // 1. Direct match in dictionary
  if (KNOWN_EXACT_NAMES[trimmed]) {
    return KNOWN_EXACT_NAMES[trimmed];
  }

  // 2. Check if already Latin/English
  if (!/[\u0600-\u06FF]/.test(trimmed)) {
    return trimmed;
  }

  // 3. Split by words and transliterate piece by piece
  const words = trimmed.split(" ");
  const translatedWords = words.map((w) => {
    if (KNOWN_EXACT_NAMES[w]) {
      return KNOWN_EXACT_NAMES[w];
    }

    let word = w;
    let prefix = "";
    if (word.startsWith("ال")) {
      prefix = "Al-";
      word = word.slice(2);
      if (KNOWN_EXACT_NAMES[word]) {
        return prefix + KNOWN_EXACT_NAMES[word];
      }
    } else if (word.startsWith("وال")) {
      prefix = "Wal-";
      word = word.slice(3);
    } else if (word.startsWith("بال")) {
      prefix = "Bil-";
      word = word.slice(3);
    }

    let out = "";
    for (let i = 0; i < word.length; i++) {
      const ch = word[i];
      const mapped = CHAR_MAP[ch];
      if (mapped !== undefined) {
        out += i === 0 ? mapped : mapped.toLowerCase();
      } else {
        out += ch;
      }
    }

    const fullWord = prefix + (out.charAt(0).toUpperCase() + out.slice(1));
    return fullWord;
  });

  return translatedWords.join(" ");
}

