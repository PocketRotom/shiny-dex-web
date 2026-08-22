import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { parseShiniesExcel } from "@/lib/excelParser";
import * as path from "path";
import * as fs from "fs";

export const dynamic = "force-dynamic";

let inMemoryTrainers: any[] | null = null;

function getFallbackTrainers() {
  if (inMemoryTrainers) return inMemoryTrainers;
  try {
    const excelPath = path.resolve(process.cwd(), "_Shinies.xlsx");
    if (fs.existsSync(excelPath)) {
      const buffer = fs.readFileSync(excelPath);
      const parsed = parseShiniesExcel(buffer);
      inMemoryTrainers = parsed.trainers.map((t, idx) => ({
        id: idx + 1,
        name: t.name,
        trainerIdCode: t.trainerIdCode,
        isUserTrainer: true,
        game: {
          id: idx + 1,
          name: t.game,
          abbreviation: t.game,
          generation: 8,
          console: "Switch",
          color: "#3b82f6",
        },
      }));
      return inMemoryTrainers;
    }
  } catch (e) {
    console.error("Error loading fallback trainers:", e);
  }
  return [];
}

export async function GET() {
  try {
    const trainers = await prisma.trainer.findMany({
      include: {
        game: true,
        _count: {
          select: { ownedPokemon: true },
        },
      },
      orderBy: { name: "asc" },
    });

    const formatted = trainers.map((t) => ({
      ...t,
      shinyCount: t._count.ownedPokemon,
    }));

    return NextResponse.json({ success: true, data: formatted });
  } catch (error: any) {
    const fallback = getFallbackTrainers();
    return NextResponse.json({ success: true, data: fallback, isFallback: true });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, gameId, trainerIdCode, isUserTrainer } = body;

    if (!name?.trim()) {
      return NextResponse.json(
        { success: false, error: "Trainer name is required" },
        { status: 400 }
      );
    }

    try {
      const newTrainer = await prisma.trainer.create({
        data: {
          name: name.trim(),
          gameId: gameId ? parseInt(String(gameId), 10) : null,
          trainerIdCode: trainerIdCode ? String(trainerIdCode).trim() : null,
          isUserTrainer: isUserTrainer ?? true,
        },
        include: { game: true },
      });

      return NextResponse.json({ success: true, data: newTrainer });
    } catch (dbErr) {
      const fallback = getFallbackTrainers();
      const newTrainer = {
        id: fallback.length + 1,
        name: name.trim(),
        trainerIdCode: trainerIdCode || null,
        isUserTrainer: isUserTrainer ?? true,
        gameId: gameId ? parseInt(String(gameId), 10) : null,
        shinyCount: 0,
      };
      fallback.push(newTrainer);

      return NextResponse.json({ success: true, data: newTrainer, isFallback: true });
    }
  } catch (error: any) {
    console.error("Error creating trainer:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, name, gameId, trainerIdCode, isUserTrainer } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Trainer ID is required" },
        { status: 400 }
      );
    }

    try {
      const updated = await prisma.trainer.update({
        where: { id: parseInt(String(id), 10) },
        data: {
          name: name?.trim(),
          gameId: gameId ? parseInt(String(gameId), 10) : null,
          trainerIdCode: trainerIdCode ? String(trainerIdCode).trim() : null,
          isUserTrainer: isUserTrainer ?? true,
        },
        include: { game: true },
      });

      return NextResponse.json({ success: true, data: updated });
    } catch (dbErr) {
      const fallback = getFallbackTrainers();
      const idx = fallback.findIndex((t) => t.id === parseInt(String(id), 10));
      if (idx >= 0) {
        fallback[idx] = {
          ...fallback[idx],
          name: name?.trim() || fallback[idx].name,
          trainerIdCode: trainerIdCode !== undefined ? trainerIdCode : fallback[idx].trainerIdCode,
          gameId: gameId !== undefined ? gameId : fallback[idx].gameId,
        };
        return NextResponse.json({ success: true, data: fallback[idx], isFallback: true });
      }

      return NextResponse.json({ success: false, error: "Trainer not found" }, { status: 404 });
    }
  } catch (error: any) {
    console.error("Error updating trainer:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    const reassignToTrainerId = searchParams.get("reassignToTrainerId");

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Trainer ID is required" },
        { status: 400 }
      );
    }

    const trainerIdNum = parseInt(id, 10);

    try {
      if (reassignToTrainerId) {
        const targetId = parseInt(reassignToTrainerId, 10);
        await prisma.ownedPokemon.updateMany({
          where: { trainerId: trainerIdNum },
          data: { trainerId: targetId > 0 ? targetId : null },
        });
      } else {
        await prisma.ownedPokemon.updateMany({
          where: { trainerId: trainerIdNum },
          data: { trainerId: null },
        });
      }

      await prisma.trainer.delete({ where: { id: trainerIdNum } });
      return NextResponse.json({ success: true, message: "Trainer deleted" });
    } catch (dbErr) {
      const fallback = getFallbackTrainers();
      inMemoryTrainers = fallback.filter((t) => t.id !== trainerIdNum);
      return NextResponse.json({ success: true, message: "Trainer deleted (local)" });
    }
  } catch (error: any) {
    console.error("Error deleting trainer:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
