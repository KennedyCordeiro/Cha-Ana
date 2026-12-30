import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { sanitizeHttpUrl } from "@/lib/utils";
import GiftModel from "@/models/Gift";

interface RawImportItem {
  name?: unknown;
  category?: unknown;
  exampleUrl?: unknown;
}

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();
    const body = await request.json();

    const rawItems: RawImportItem[] = Array.isArray(body)
      ? body
      : Array.isArray(body?.items)
        ? body.items
        : [];

    if (rawItems.length === 0) {
      return NextResponse.json(
        { error: "Nenhum item válido encontrado para importação." },
        { status: 400 }
      );
    }

    const docs = rawItems
      .map((item) => ({
        name: typeof item.name === "string" ? item.name.trim() : "",
        category:
          typeof item.category === "string" && item.category.trim()
            ? item.category.trim()
            : "Cozinha",
        exampleUrl:
          typeof item.exampleUrl === "string"
            ? sanitizeHttpUrl(item.exampleUrl)
            : "",
        isReserved: false,
      }))
      .filter((item) => item.name.length > 0);

    if (docs.length === 0) {
      return NextResponse.json(
        { error: "Todos os itens enviados estavam sem nome." },
        { status: 400 }
      );
    }

    const inserted = await GiftModel.insertMany(docs);

    return NextResponse.json(
      {
        importedCount: inserted.length,
        gifts: inserted,
        message: `${inserted.length} presentes importados com sucesso!`,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Erro ao importar presentes:", error);
    return NextResponse.json(
      { error: "Não foi possível importar os presentes." },
      { status: 500 }
    );
  }
}
