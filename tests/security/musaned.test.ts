import assert from "node:assert/strict";
import { test } from "node:test";
import { extractImagesFromPdfBuffer, parseMusanedText } from "../../src/lib/parsers/musaned";

function jpegStream(size: number, fill = 0x41) {
  const jpeg = Buffer.alloc(size, fill);
  jpeg.set([0xff, 0xd8, 0xff]);
  jpeg.writeUInt16BE(0xffd9, size - 2);
  return jpeg;
}

function imageObject(id: number, width: number, height: number, jpeg: Buffer) {
  return Buffer.concat([
    Buffer.from(`${id} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /Filter /DCTDecode >>\nstream\n`),
    jpeg,
    Buffer.from("\nendstream\nendobj\n"),
  ]);
}

test("Musaned selects a distinct portrait and keeps the passport scan separate", () => {
  const portrait = jpegStream(3600);
  const passport = jpegStream(22000, 0x42);
  const document = Buffer.concat([
    imageObject(1, 274, 400, passport),
    imageObject(2, 320, 56, jpegStream(700)),
    imageObject(3, 148, 238, portrait),
  ]);

  assert.deepEqual(extractImagesFromPdfBuffer(document), {
    personalPhotoBuffer: portrait,
    passportPhotoBuffer: passport,
  });
});

test("Musaned does not suggest a lone scan or choose between ambiguous portraits", () => {
  const passport = imageObject(1, 274, 400, jpegStream(22000));
  assert.equal(extractImagesFromPdfBuffer(passport).personalPhotoBuffer, null);

  const ambiguous = Buffer.concat([
    passport,
    imageObject(2, 148, 238, jpegStream(3600)),
    imageObject(3, 132, 170, jpegStream(3300)),
  ]);
  const images = extractImagesFromPdfBuffer(ambiguous);
  assert.equal(images.personalPhotoBuffer, null);
  assert.equal(images.passportPhotoBuffer?.length, 22000);
});

test("Musaned reads worker and emergency fields from their respective sections", () => {
  const document = [
    "الاسم: علي حسن", "الدولة: إثيوبيا", "المدينة: Fixture City", "العنوان: Worker Sample Address",
    "بيانات التواصل في حالة الطوارئ", "الاسم: Sample Contact", "صلة القرابة: Parent",
    "رقم الهاتف: 0000000000", "العنوان: Contact Sample Address",
  ].join("\n");
  const data = parseMusanedText(document);
  assert.equal(data.fullNameAr, "علي حسن");
  assert.equal(data.city, "Fixture City");
  assert.equal(data.address, "Worker Sample Address");
  assert.equal(data.emergencyName, "Sample Contact");
  assert.equal(data.emergencyPhone, "0000000000");
  assert.equal(data.emergencyAddress, "Contact Sample Address");

  const noContact = parseMusanedText("الاسم: Fixture Candidate\nالدولة: إثيوبيا");
  assert.equal(noContact.address, "");
  assert.equal(noContact.emergencyName, "");
  assert.equal(noContact.emergencyPhone, "");
  assert.equal(noContact.age, 0);
});

test("Musaned splits inline reversed PDF pairs and detects countries without sample defaults", () => {
  const reversedPdfText = [
    "EQ2607850 :ةيوهلا مقر EDRIS MUNIRA KEDIR :مسالا",
    "بيانات العنوان",
    "ةلودلا: كينيا",
    "NAIROBI :ةنيدملا",
    "WESTLANDS :العنوان",
    "بيانات لصاوتلا يف ةلاح الطوارئ",
    "FATHER :ةبارقلا ةلص KEDIR EDRIS :مسالا",
    "WESTLANDS :العنوان 0984788440 :فتاهلا مقر",
  ].join("\n");

  const data = parseMusanedText(reversedPdfText);
  assert.equal(data.fullNameEn, "EDRIS MUNIRA KEDIR");
  assert.equal(data.workerNationalId, "EQ2607850");
  assert.equal(data.country, "كينيا");
  assert.equal(data.nationalityId, "kenya");
  assert.equal(data.city, "NAIROBI");
  assert.equal(data.address, "WESTLANDS");
  assert.equal(data.emergencyName, "KEDIR EDRIS");
  assert.equal(data.emergencyRelation, "FATHER");
  assert.equal(data.emergencyPhone, "0984788440");
  assert.equal(data.emergencyAddress, "WESTLANDS");

  const unknownCountry = parseMusanedText("الاسم: سارة أحمد");
  assert.equal(unknownCountry.country, "");
  assert.equal(unknownCountry.nationalityId, "");

  const gluedSkills = parseMusanedText("الاسم: سارة\nالمهارات: افطلألاسلاجمسبالمليكليسغ");
  assert.equal(gluedSkills.rawSkillsText, "غسيل كي الملابس مجالسة الأطفال");
  assert.equal(gluedSkills.skills.skillWashingIroning, true);
  assert.equal(gluedSkills.skills.skillChildCare, true);

  const sudanDoc = parseMusanedText([
    "مسالا: ىلعهللدبعىلعرمع مقر ةيوهلا: 2932759436",
    "المهارات: دجملماعفيظنتلاغةيرعلدحتي",
    "ةلودلا: السودان",
    "ةنيدملا: خيشلربج",
    "بيانات لصاوتلا يف ةلاح الطوارئ",
    "مسالا: ALI ABDALLA",
    "ةبارقلاةلص:",
    "مقر فتاهلا: 0119315661",
  ].join("\n"));
  assert.equal(sudanDoc.fullNameAr, "عمر علي عبدالله علي");
  assert.equal(sudanDoc.fullNameEn, "Omar Ali Abdallah Ali");
  assert.equal(sudanDoc.city, "جبرة الشيخ");
  assert.equal(sudanDoc.emergencyRelation, "");
  assert.ok(sudanDoc.rawSkillsText.includes("يتحدث"));
  assert.ok(sudanDoc.rawSkillsText.includes("التنظيف"));
  assert.ok(sudanDoc.rawSkillsText.includes("مجد"));
});

test("Musaned extracts tall portrait when passport scan is landscape", () => {
  const portrait = jpegStream(4000);
  const passport = jpegStream(22000, 0x42);
  const document = Buffer.concat([
    imageObject(1, 500, 320, passport),
    imageObject(2, 240, 360, portrait),
  ]);

  const images = extractImagesFromPdfBuffer(document);
  assert.equal(images.personalPhotoBuffer?.length, 4000);
  assert.equal(images.passportPhotoBuffer?.length, 22000);
});

test("Musaned extracts portrait JPEG even with trailing newline padding after EOI", () => {
  const portrait = jpegStream(3600);
  const paddedPortrait = Buffer.concat([portrait, Buffer.from("\n")]);
  const passport = jpegStream(22000, 0x42);
  const document = Buffer.concat([
    imageObject(1, 274, 400, passport),
    imageObject(2, 148, 238, paddedPortrait),
  ]);

  const images = extractImagesFromPdfBuffer(document);
  assert.ok(images.personalPhotoBuffer);
  assert.equal(images.personalPhotoBuffer.length, 3600);
  assert.equal(images.passportPhotoBuffer?.length, 22000);
});
