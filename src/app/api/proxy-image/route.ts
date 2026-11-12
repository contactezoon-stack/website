import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const targetUrl = searchParams.get("url");

  if (!targetUrl) {
    return NextResponse.json({ error: "Missing url parameter" }, { status: 400 });
  }

  try {
    // 1. Handle local files in public directory
    if (targetUrl.startsWith("/") && !targetUrl.startsWith("//")) {
      const cleanPath = targetUrl.split("?")[0].replace(/^\//, "");
      const filePath = path.join(process.cwd(), "public", cleanPath);

      try {
        const fileBuffer = await fs.readFile(filePath);
        const ext = path.extname(filePath).toLowerCase();
        const mimeTypes: Record<string, string> = {
          ".jpg": "image/jpeg",
          ".jpeg": "image/jpeg",
          ".png": "image/png",
          ".webp": "image/webp",
          ".svg": "image/svg+xml",
        };

        return new Response(fileBuffer, {
          status: 200,
          headers: {
            "Content-Type": mimeTypes[ext] || "image/jpeg",
            "Cache-Control": "public, max-age=86400, stale-while-revalidate=86400",
            "Access-Control-Allow-Origin": "*",
          },
        });
      } catch {
        // Fallback to fetch if file not directly on disk
        const host = req.headers.get("host") || "localhost:3000";
        const protocol = req.headers.get("x-forwarded-proto") || "http";
        const fullUrl = `${protocol}://${host}${targetUrl}`;
        const res = await fetch(fullUrl);
        if (!res.ok) {
          return NextResponse.json({ error: "Failed to fetch relative image" }, { status: res.status });
        }
        const buffer = await res.arrayBuffer();
        return new Response(buffer, {
          status: 200,
          headers: {
            "Content-Type": res.headers.get("content-type") || "image/jpeg",
            "Cache-Control": "public, max-age=86400",
            "Access-Control-Allow-Origin": "*",
          },
        });
      }
    }

    // 2. Handle remote absolute URLs (Cloudflare R2, S3, CDN, etc.)
    const response = await fetch(targetUrl);
    if (!response.ok) {
      return NextResponse.json(
        { error: `Remote image fetch failed with status ${response.status}` },
        { status: response.status }
      );
    }

    const contentType = response.headers.get("content-type") || "image/jpeg";
    const arrayBuffer = await response.arrayBuffer();

    return new Response(arrayBuffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=86400, stale-while-revalidate=86400",
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, OPTIONS",
      },
    });
  } catch (error: any) {
    console.error("Proxy image error:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to proxy image" },
      { status: 500 }
    );
  }
}

