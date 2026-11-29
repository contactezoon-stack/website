import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(scriptDir, "..");
const pdfjsRoot = path.join(rootDir, "node_modules", "pdfjs-dist");
const targetRoot = path.join(rootDir, "public", "vendor", "pdfjs");

const workerSrc = path.join(pdfjsRoot, "build", "pdf.worker.min.mjs");
const cmapsSrc = path.join(pdfjsRoot, "cmaps");
const fontsSrc = path.join(pdfjsRoot, "standard_fonts");

if (!fs.existsSync(pdfjsRoot)) {
  console.warn("sync-pdfjs-assets: pdfjs-dist is not installed yet; skipping sync.");
  process.exit(0);
}

fs.mkdirSync(targetRoot, { recursive: true });

if (fs.existsSync(workerSrc)) {
  fs.copyFileSync(workerSrc, path.join(targetRoot, "pdf.worker.min.mjs"));
}

if (fs.existsSync(cmapsSrc)) {
  fs.cpSync(cmapsSrc, path.join(targetRoot, "cmaps"), { recursive: true, force: true });
}

if (fs.existsSync(fontsSrc)) {
  fs.cpSync(fontsSrc, path.join(targetRoot, "standard_fonts"), { recursive: true, force: true });
}

console.log("Synced PDF.js worker, CMaps, and standard fonts to public/vendor/pdfjs.");
