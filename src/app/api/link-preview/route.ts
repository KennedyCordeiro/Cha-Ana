import { NextRequest, NextResponse } from "next/server";
import { sanitizeHttpUrl } from "@/lib/utils";

function isPrivateHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  if (
    host === "localhost" ||
    host === "127.0.0.1" ||
    host === "0.0.0.0" ||
    host === "::1" ||
    host.endsWith(".local")
  ) {
    return true;
  }

  // Bloqueia faixas de IP privadas IPv4 (10.x, 172.16-31.x, 192.168.x, 169.254.x)
  const ipv4Match = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4Match) {
    const [, a, b] = ipv4Match.map(Number);
    if (
      a === 10 ||
      a === 127 ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 169 && b === 254)
    ) {
      return true;
    }
  }

  return false;
}

function extractMetaImage(html: string, baseUrl: string): string {
  const patterns = [
    /<meta[^>]+(?:property|name)=["'](?:og:image|og:image:secure_url|twitter:image|twitter:image:src)["'][^>]+content=["']([^"']+)["'][^>]*>/i,
    /<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["'](?:og:image|og:image:secure_url|twitter:image|twitter:image:src)["'][^>]*>/i,
    /<link[^>]+rel=["']image_src["'][^>]+href=["']([^"']+)["'][^>]*>/i,
    /<link[^>]+href=["']([^"']+)["'][^>]+rel=["']image_src["'][^>]*>/i,
  ];

  for (const regex of patterns) {
    const match = html.match(regex);
    const rawCandidate = match?.[1]?.trim();
    if (!rawCandidate) continue;

    try {
      const resolved = new URL(rawCandidate, baseUrl).toString();
      const safe = sanitizeHttpUrl(resolved);
      if (safe) return safe;
    } catch {
      continue;
    }
  }

  return "";
}

export async function GET(request: NextRequest) {
  const rawUrl = request.nextUrl.searchParams.get("url") ?? "";
  const safeUrl = sanitizeHttpUrl(rawUrl);

  if (!safeUrl) {
    return NextResponse.json({ imageUrl: null }, { status: 400 });
  }

  try {
    const parsed = new URL(safeUrl);
    if (isPrivateHost(parsed.hostname)) {
      return NextResponse.json({ imageUrl: null }, { status: 400 });
    }

    const res = await fetch(safeUrl, {
      method: "GET",
      redirect: "follow",
      signal: AbortSignal.timeout(5000),
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; ChaDeCasaNovaBot/1.0; +https://vercel.app)",
        Accept: "text/html,application/xhtml+xml",
      },
    });

    if (!res.ok) {
      return NextResponse.json({ imageUrl: null }, { status: 200 });
    }

    const contentType = res.headers.get("content-type") ?? "";
    if (!contentType.includes("text/html")) {
      return NextResponse.json({ imageUrl: null }, { status: 200 });
    }

    // Lê apenas os primeiros ~120 KB onde ficam as meta tags do <head>
    const html = (await res.text()).slice(0, 120_000);
    const imageUrl = extractMetaImage(html, safeUrl) || null;

    return NextResponse.json(
      { imageUrl },
      {
        status: 200,
        headers: {
          "Cache-Control": "public, max-age=86400, s-maxage=86400",
        },
      }
    );
  } catch {
    return NextResponse.json({ imageUrl: null }, { status: 200 });
  }
}
