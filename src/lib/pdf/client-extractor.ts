export const PDFJS_WORKER_SRC = "/vendor/pdfjs/pdf.worker.min.mjs";
export const PDFJS_CMAP_URL = "/vendor/pdfjs/cmaps/";
export const PDFJS_STANDARD_FONT_DATA_URL = "/vendor/pdfjs/standard_fonts/";

export interface SafePdfDocumentOptions {
  data: ArrayBuffer | Uint8Array;
  isEvalSupported: false;
  disableFontFace: true;
  useWorkerFetch: false;
  cMapUrl: string;
  cMapPacked: true;
  standardFontDataUrl: string;
}

/**
 * Builds hardened PDF.js document options:
 * - disables eval / dynamic Function evaluation (`isEvalSupported: false`)
 * - points CMap and standard fonts strictly to same-origin self-hosted assets
 */
export function buildSafePdfDocumentOptions(data: ArrayBuffer | Uint8Array): SafePdfDocumentOptions {
  return {
    data,
    isEvalSupported: false,
    disableFontFace: true,
    useWorkerFetch: false,
    cMapUrl: PDFJS_CMAP_URL,
    cMapPacked: true,
    standardFontDataUrl: PDFJS_STANDARD_FONT_DATA_URL,
  };
}

/**
 * Extracts text from a PDF file on the client using the bundled npm `pdfjs-dist` package
 * and same-origin worker without external CDNs or eval execution.
 */
export async function extractPdfTextWithLocalPdfJs(file: File): Promise<string> {
  const pdfjsLib = await import("pdfjs-dist");
  pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER_SRC;

  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument(buildSafePdfDocumentOptions(arrayBuffer));
  const pdf = await loadingTask.promise;

  let text = "";
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();
    let lastY: number | null = null;
    let lastX: number | null = null;
    let lastWidth = 0;
    let pageStr = "";

    for (const item of textContent.items as Array<{ str?: string; width?: number; hasEOL?: boolean; transform?: number[] }>) {
      const str = item.str || "";
      const x = Array.isArray(item.transform) && typeof item.transform[4] === "number" ? item.transform[4] : null;
      const y = Array.isArray(item.transform) && typeof item.transform[5] === "number" ? item.transform[5] : null;
      const width = typeof item.width === "number" ? item.width : 0;

      if (lastY !== null && y !== null && Math.abs(y - lastY) > 2) {
        pageStr += "\n";
      } else if (pageStr && !pageStr.endsWith("\n") && !pageStr.endsWith(" ") && str && !str.startsWith(" ")) {
        const gap = lastX !== null && x !== null ? (x < lastX ? lastX - (x + width) : x - (lastX + lastWidth)) : 99;
        if (gap > 2.2) {
          pageStr += " ";
        }
      }
      pageStr += str;
      if (item.hasEOL) {
        pageStr += "\n";
      }
      if (y !== null) {
        lastY = y;
      }
      if (x !== null) {
        lastX = x;
        lastWidth = width;
      }
    }
    text += pageStr + "\n";
  }

  return text;
}
