import { NextRequest, NextResponse } from "next/server";
import { sanitizeHttpUrl } from "@/lib/utils";

const USER_AGENTS = [
  "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)",
  "WhatsApp/2.23.20.0",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
];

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

function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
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
      const cleaned = decodeHtmlEntities(rawCandidate);
      const resolved = new URL(cleaned, baseUrl).toString();
      const safe = sanitizeHttpUrl(resolved);
      if (safe) return safe;
    } catch {
      continue;
    }
  }

  // Fallback: tenta extrair de JSON-LD (comum em páginas de produto)
  const jsonLdMatch = html.match(
    /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/i,
  );
  if (jsonLdMatch?.[1]) {
    try {
      const data = JSON.parse(jsonLdMatch[1].trim());
      const img = Array.isArray(data?.image) ? data.image[0] : data?.image;
      if (typeof img === "string") {
        const safe = sanitizeHttpUrl(new URL(img, baseUrl).toString());
        if (safe) return safe;
      }
    } catch {
      // ignora JSON inválido
    }
  }

  return "";
}

async function fetchMercadoLivreApiImage(url: string): Promise<string | null> {
  const match = url.match(/MLB-?(\d{8,12})/i);
  if (!match) return null;

  const itemId = `MLB${match[1]}`;
  try {
    const res = await fetch(`https://api.mercadolibre.com/items/${itemId}`, {
      signal: AbortSignal.timeout(4000),
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return null;
    const data = await res.json();
    const candidate = data?.pictures?.[0]?.secure_url || data?.thumbnail;
    return typeof candidate === "string"
      ? sanitizeHttpUrl(candidate) || null
      : null;
  } catch {
    return null;
  }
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

    let finalUrl = safeUrl;
    let imageUrl: string | null = null;

    for (const userAgent of USER_AGENTS) {
      try {
        const res = await fetch(safeUrl, {
          method: "GET",
          redirect: "follow",
          signal: AbortSignal.timeout(5000),
          headers: {
            "User-Agent": userAgent,
            Accept:
              "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
            "Accept-Language": "pt-BR,pt;q=0.9,en;q=0.8",
          },
        });

        if (!res.ok) continue;
        finalUrl = res.url || safeUrl;

        const contentType = res.headers.get("content-type") ?? "";
        if (!contentType.includes("text/html")) continue;

        const html = (await res.text()).slice(0, 200_000);
        const found = extractMetaImage(html, finalUrl);
        if (found) {
          imageUrl = found;
          break;
        }
      } catch {
        continue;
      }
    }

    // Fallback para Mercado Livre via API pública caso o HTML não traga og:image
    if (
      !imageUrl &&
      (finalUrl.includes("mercadolivre.com") ||
        safeUrl.includes("mercadolivre.com") ||
        safeUrl.includes("meli.la"))
    ) {
      imageUrl = await fetchMercadoLivreApiImage(finalUrl);
    }

    return NextResponse.json(
      { imageUrl },
      {
        status: 200,
        headers: {
          "Cache-Control": imageUrl
            ? "public, max-age=86400, s-maxage=86400"
            : "no-store",
        },
      },
    );
  } catch {
    return NextResponse.json(
      { imageUrl: null },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  }
}
