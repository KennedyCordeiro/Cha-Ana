import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { sanitizeHttpUrl } from "@/lib/utils";
import GiftModel from "@/models/Gift";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await connectToDatabase();
    const gifts = await GiftModel.find({})
      .sort({ category: 1, name: 1, createdAt: 1 })
      .lean();

    return NextResponse.json({ gifts }, { status: 200 });
  } catch (error) {
    console.error("Erro ao buscar presentes:", error);
    return NextResponse.json(
      { error: "Não foi possível carregar a lista de presentes." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();
    const body = await request.json();

    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const category =
      typeof body?.category === "string" && body.category.trim()
        ? body.category.trim()
        : "Cozinha";
    const exampleUrl =
      typeof body?.exampleUrl === "string"
        ? sanitizeHttpUrl(body.exampleUrl)
        : "";

    if (!name) {
      return NextResponse.json(
        { error: "O nome do presente é obrigatório." },
        { status: 400 }
      );
    }

    const gift = await GiftModel.create({
      name,
      category,
      exampleUrl,
      isReserved: false,
    });

    return NextResponse.json({ gift }, { status: 201 });
  } catch (error) {
    console.error("Erro ao criar presente:", error);
    return NextResponse.json(
      { error: "Não foi possível adicionar o presente." },
      { status: 500 }
    );
  }
}
