import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import GiftModel from "@/models/Gift";
import { INITIAL_GIFTS } from "@/data/gifts";

export async function POST() {
  try {
    await connectToDatabase();
    const existingCount = await GiftModel.countDocuments();

    if (existingCount > 0) {
      return NextResponse.json(
        {
          seeded: false,
          count: existingCount,
          message: `A lista já possui ${existingCount} itens cadastrados.`,
        },
        { status: 200 }
      );
    }

    const docs = INITIAL_GIFTS.map((item) => ({
      name: item.name,
      category: item.category,
      exampleUrl: item.exampleUrl ?? "",
      isReserved: false,
    }));

    const inserted = await GiftModel.insertMany(docs);

    return NextResponse.json(
      {
        seeded: true,
        count: inserted.length,
        message: `${inserted.length} presentes iniciais cadastrados com sucesso!`,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Erro ao popular lista inicial:", error);
    return NextResponse.json(
      { error: "Não foi possível popular a lista inicial." },
      { status: 500 }
    );
  }
}
