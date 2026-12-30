import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { Gift, ImportGiftItem } from "@/types/gift";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Aplica máscara simples de WhatsApp: (00) 00000-0000
 */
export function formatPhone(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 11);

  if (digits.length === 0) return "";
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

/**
 * Normaliza telefone mantendo apenas dígitos para comparação confiável.
 */
export function normalizePhone(phone: string): string {
  return phone.replace(/\D/g, "");
}

/**
 * Garante que links de exemplo usem apenas protocolos http/https,
 * bloqueando URLs inseguras como file:// ou javascript:.
 */
export function sanitizeHttpUrl(url?: string | null): string {
  if (!url || typeof url !== "string") return "";
  const trimmed = url.trim();
  if (!trimmed) return "";

  if (/^(file|javascript|data|vbscript):/i.test(trimmed)) {
    return "";
  }

  const candidate = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
    return "";
  } catch {
    return "";
  }
}

/**
 * Escapa uma célula para CSV com suporte a vírgulas, aspas e quebras de linha.
 */
function escapeCsvCell(value: string): string {
  const sanitized = value.replace(/"/g, '""');
  if (/[",\n\r;]/.test(sanitized)) {
    return `"${sanitized}"`;
  }
  return sanitized;
}

/**
 * Exporta a lista de presentes para CSV (UTF-8 com BOM para abrir corretamente no Excel).
 */
export function exportGiftsToCsv(gifts: Gift[]): string {
  const headers = [
    "Nome",
    "Categoria",
    "Status",
    "Reservado Por",
    "Telefone",
    "Data da Reserva",
    "Link de Exemplo",
  ];

  const rows = gifts.map((gift) => [
    gift.name,
    gift.category,
    gift.isReserved ? "Reservado" : "Disponível",
    gift.reservedBy?.name ?? "",
    gift.reservedBy?.phone ?? "",
    gift.reservedBy?.reservedAt
      ? new Date(gift.reservedBy.reservedAt).toLocaleString("pt-BR")
      : "",
    gift.exampleUrl ?? "",
  ]);

  const csvLines = [
    headers.map(escapeCsvCell).join(","),
    ...rows.map((row) => row.map(escapeCsvCell).join(",")),
  ];

  return "\uFEFF" + csvLines.join("\r\n");
}

/**
 * Faz o parse de um arquivo CSV com colunas flexíveis (Nome/Presente, Categoria, Link/URL).
 */
export function parseCsvGifts(csvText: string): ImportGiftItem[] {
  const cleanText = csvText.replace(/^\uFEFF/, "").trim();
  if (!cleanText) return [];

  const lines = cleanText.split(/\r?\n/).filter((line) => line.trim().length > 0);
  if (lines.length === 0) return [];

  const firstLine = lines[0];
  const delimiter = firstLine.includes(";") && !firstLine.includes(",") ? ";" : ",";

  const parseLine = (line: string): string[] => {
    const cells: string[] = [];
    let current = "";
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === delimiter && !inQuotes) {
        cells.push(current.trim());
        current = "";
      } else {
        current += char;
      }
    }
    cells.push(current.trim());
    return cells;
  };

  const firstCells = parseLine(lines[0]).map((c) => c.toLowerCase());
  const hasHeader = firstCells.some(
    (c) => c.includes("nome") || c.includes("presente") || c.includes("item") || c.includes("name")
  );

  let nameIdx = 0;
  let categoryIdx = 1;
  let urlIdx = 2;
  let startRow = 0;

  if (hasHeader) {
    startRow = 1;
    const foundName = firstCells.findIndex(
      (c) => c.includes("nome") || c.includes("presente") || c.includes("item") || c.includes("name")
    );
    const foundCat = firstCells.findIndex(
      (c) => c.includes("categ") || c.includes("category")
    );
    const foundUrl = firstCells.findIndex(
      (c) => c.includes("link") || c.includes("url") || c.includes("exemplo")
    );

    nameIdx = foundName >= 0 ? foundName : 0;
    categoryIdx = foundCat >= 0 ? foundCat : -1;
    urlIdx = foundUrl >= 0 ? foundUrl : -1;
  }

  const items: ImportGiftItem[] = [];
  for (let i = startRow; i < lines.length; i++) {
    const cells = parseLine(lines[i]);
    const name = cells[nameIdx]?.trim();
    if (!name) continue;

    items.push({
      name,
      category:
        categoryIdx >= 0 && cells[categoryIdx]?.trim()
          ? cells[categoryIdx].trim()
          : "Cozinha",
      exampleUrl:
        urlIdx >= 0 && cells[urlIdx]?.trim() ? cells[urlIdx].trim() : "",
    });
  }

  return items;
}
