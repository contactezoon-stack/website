import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

const MIME_MAP: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  mp4: "video/mp4",
  webm: "video/webm",
  mov: "video/quicktime",
  woff2: "font/woff2",
  woff: "font/woff",
  ttf: "font/ttf",
  otf: "font/otf",
};

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  try {
    const resolved = await params;
    const segments = resolved.path || [];
    if (segments.length !== 2 || !["hero-banners", "brand-fonts", "personal-photos", "standing-photos", "worker-videos"].includes(segments[0])
      || !/^[a-z0-9_-]+\.[a-z0-9]+$/i.test(segments[1])) {
      return new NextResponse("Not Found", { status: 404 });
    }

    // Prevent directory traversal
    const safeSegments = segments.filter((s) => s !== ".." && s !== "." && !s.includes("\\"));
    const uploadsBase = path.resolve(process.cwd(), "public", "uploads");
    const targetFile = path.resolve(uploadsBase, ...safeSegments);

    if (!targetFile.startsWith(uploadsBase + path.sep)) {
      return new NextResponse("Forbidden", { status: 403 });
    }

    const ext = path.extname(targetFile).replace(".", "").toLowerCase();
    const contentType = MIME_MAP[ext];
    if (!contentType) {
      return new NextResponse("Forbidden file type", { status: 403 });
    }

    const data = await fs.readFile(targetFile);
    return new NextResponse(data, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new NextResponse("Not Found", { status: 404 });
  }
}
