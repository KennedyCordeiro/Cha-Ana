import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { sanitizeHttpUrl } from "@/lib/utils";
import GiftModel from "@/models/Gift";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    await connectToDatabase();
    const { id } = await context.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: "ID de presente inválido." },
        { status: 400 }
      );
    }

    const body = await request.json();

    // 1. Reserva atômica pelo convidado (evita condição de corrida / 409 Conflict)
    if (body?.action === "reserve") {
      const guestName =
        typeof body?.reservedBy?.name === "string"
          ? body.reservedBy.name.trim()
          : "";
      const guestPhone =
        typeof body?.reservedBy?.phone === "string"
          ? body.reservedBy.phone.trim()
          : "";

      if (!guestName || !guestPhone) {
        return NextResponse.json(
          { error: "Nome e telefone são obrigatórios para reservar." },
          { status: 400 }
        );
      }

      const reservedGift = await GiftModel.findOneAndUpdate(
        { _id: id, isReserved: false },
        {
          $set: {
            isReserved: true,
            reservedBy: {
              name: guestName,
              phone: guestPhone,
              reservedAt: new Date(),
            },
          },
        },
        { new: true }
      ).lean();

      if (!reservedGift) {
        const exists = await GiftModel.findById(id).lean();
        if (!exists) {
          return NextResponse.json(
            { error: "Presente não encontrado." },
            { status: 404 }
          );
        }

        return NextResponse.json(
          {
            error:
              "Este presente acabou de ser escolhido por outro convidado!",
            code: "ALREADY_RESERVED",
          },
          { status: 409 }
        );
      }

      return NextResponse.json({ gift: reservedGift }, { status: 200 });
    }

    // 2. Liberar presente (deixar disponível novamente)
    if (body?.action === "release" || body?.isReserved === false) {
      const releasedGift = await GiftModel.findByIdAndUpdate(
        id,
        {
          $set: { isReserved: false },
          $unset: { reservedBy: 1 },
        },
        { new: true }
      ).lean();

      if (!releasedGift) {
        return NextResponse.json(
          { error: "Presente não encontrado." },
          { status: 404 }
        );
      }

      return NextResponse.json({ gift: releasedGift }, { status: 200 });
    }

    // 3. Atualização administrativa (nome, categoria, link de exemplo, dados de quem reservou)
    const updateSet: Record<string, unknown> = {};

    if (typeof body?.name === "string" && body.name.trim()) {
      updateSet.name = body.name.trim();
    }
    if (typeof body?.category === "string" && body.category.trim()) {
      updateSet.category = body.category.trim();
    }
    if (typeof body?.exampleUrl === "string") {
      updateSet.exampleUrl = sanitizeHttpUrl(body.exampleUrl);
    }
    if (typeof body?.isReserved === "boolean") {
      updateSet.isReserved = body.isReserved;
    }

    if (body?.reservedBy && typeof body.reservedBy === "object") {
      const resName =
        typeof body.reservedBy.name === "string"
          ? body.reservedBy.name.trim()
          : "";
      const resPhone =
        typeof body.reservedBy.phone === "string"
          ? body.reservedBy.phone.trim()
          : "";

      if (resName && resPhone) {
        updateSet.isReserved = true;
        updateSet.reservedBy = {
          name: resName,
          phone: resPhone,
          reservedAt: body.reservedBy.reservedAt
            ? new Date(body.reservedBy.reservedAt)
            : new Date(),
        };
      }
    }

    if (Object.keys(updateSet).length === 0) {
      return NextResponse.json(
        { error: "Nenhum campo válido enviado para atualização." },
        { status: 400 }
      );
    }

    const updatedGift = await GiftModel.findByIdAndUpdate(
      id,
      { $set: updateSet },
      { new: true }
    ).lean();

    if (!updatedGift) {
      return NextResponse.json(
        { error: "Presente não encontrado." },
        { status: 404 }
      );
    }

    return NextResponse.json({ gift: updatedGift }, { status: 200 });
  } catch (error) {
    console.error("Erro ao atualizar presente:", error);
    return NextResponse.json(
      { error: "Não foi possível atualizar o presente." },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  try {
    await connectToDatabase();
    const { id } = await context.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: "ID de presente inválido." },
        { status: 400 }
      );
    }

    const deleted = await GiftModel.findByIdAndDelete(id).lean();
    if (!deleted) {
      return NextResponse.json(
        { error: "Presente não encontrado." },
        { status: 404 }
      );
    }

    return NextResponse.json({ deletedId: id }, { status: 200 });
  } catch (error) {
    console.error("Erro ao excluir presente:", error);
    return NextResponse.json(
      { error: "Não foi possível excluir o presente." },
      { status: 500 }
    );
  }
}
