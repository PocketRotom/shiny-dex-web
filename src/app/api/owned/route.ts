import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { parseShiniesExcel } from "@/lib/excelParser";
import * as path from "path";
import * as fs from "fs";

export const dynamic = "force-dynamic";

// Cache fallback data parsed from Excel in memory if DB is not yet running
declare global {
  var __inMemoryShinies: any[] | undefined;
}

function getFallbackShinies() {
  if (global.__inMemoryShinies) return global.__inMemoryShinies;
  try {
    const excelPath = path.resolve(process.cwd(), "_Shinies.xlsx");
    if (fs.existsSync(excelPath)) {
      const buffer = fs.readFileSync(excelPath);
      const parsed = parseShiniesExcel(buffer);
      global.__inMemoryShinies = parsed.shinies.map((s, idx) => ({
        id: `local-${idx + 1}`,
        pokemonId: s.pokemonId,
        customTrainerName: s.trainerName,
        status: s.status,
        nickname: null,
        dateObtained: null,
        notes: null,
        isEventDistribution: s.isEvent,
        boxNumber: s.boxNumber,
        boxSlot: s.boxSlot,
      }));
      return global.__inMemoryShinies;
    }
  } catch (e) {
    console.error("Error loading fallback shinies from Excel:", e);
  }
  return [];
}

export async function GET() {
  try {
    const owned = await prisma.ownedPokemon.findMany({
      include: {
        trainer: true,
        game: true,
      },
      orderBy: { createdAt: "asc" },
    });
    return NextResponse.json({ success: true, data: owned });
  } catch (error: any) {
    console.warn("Direct DB query failed, using fallback:", error?.message || error);
    const fallback = getFallbackShinies();
    return NextResponse.json({ success: true, data: fallback, isFallback: true });
  }
}

export async function POST(request: Request) {
  let body: any = {};
  try {
    body = await request.json();
  } catch (e) {
    return NextResponse.json({ success: false, error: "Invalid JSON body" }, { status: 400 });
  }

  const {
    pokemonId,
    trainerId,
    customTrainerName,
    gameId,
    status,
    nickname,
    dateObtained,
    notes,
    isEventDistribution,
    boxNumber,
    boxSlot,
  } = body;

  if (!pokemonId) {
    return NextResponse.json(
      { success: false, error: "pokemonId is required" },
      { status: 400 }
    );
  }

  const isEvent = Boolean(
    isEventDistribution ||
    status === "event" ||
    trainerId === 0 ||
    trainerId === "0"
  );

  const data = {
    pokemonId,
    trainerId: trainerId != null && trainerId !== "" ? parseInt(String(trainerId), 10) : null,
    customTrainerName: customTrainerName || null,
    gameId: gameId != null && gameId !== "" ? parseInt(String(gameId), 10) : null,
    status: status || (isEvent ? "event" : "good"),
    nickname: nickname || null,
    dateObtained: dateObtained ? new Date(dateObtained) : null,
    notes: notes || null,
    isEventDistribution: isEvent,
    boxNumber: boxNumber != null && boxNumber !== "" ? parseInt(String(boxNumber), 10) : null,
    boxSlot: boxSlot != null && boxSlot !== "" ? parseInt(String(boxSlot), 10) : null,
  };

  try {
    const existing = await prisma.ownedPokemon.findFirst({
      where: { pokemonId },
    });

    let result;
    if (existing) {
      result = await prisma.ownedPokemon.update({
        where: { id: existing.id },
        data,
        include: { trainer: true, game: true },
      });
    } else {
      result = await prisma.ownedPokemon.create({
        data,
        include: { trainer: true, game: true },
      });
    }

    return NextResponse.json({ success: true, data: result });
  } catch (dbError: any) {
    console.warn("DB save failed, saving to in-memory fallback:", dbError?.message || dbError);
    const fallback = getFallbackShinies();
    const idx = fallback.findIndex((s) => s.pokemonId === pokemonId);
    const newEntry = {
      id: `local-${Date.now()}`,
      ...data,
      dateObtained: data.dateObtained ? data.dateObtained.toISOString() : null,
    };

    if (idx >= 0) {
      fallback[idx] = newEntry;
    } else {
      fallback.push(newEntry);
    }

    return NextResponse.json({ success: true, data: newEntry, isFallback: true });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    const pokemonId = searchParams.get("pokemonId");

    if (!id && !pokemonId) {
      return NextResponse.json(
        { success: false, error: "Either id or pokemonId is required" },
        { status: 400 }
      );
    }

    try {
      if (id) {
        await prisma.ownedPokemon.delete({ where: { id } });
      } else if (pokemonId) {
        await prisma.ownedPokemon.deleteMany({ where: { pokemonId } });
      }
      return NextResponse.json({ success: true, message: "Deleted successfully" });
    } catch (dbError) {
      // In-memory fallback
      const fallback = getFallbackShinies();
      if (id) {
        global.__inMemoryShinies = fallback.filter((s) => s.id !== id);
      } else if (pokemonId) {
        global.__inMemoryShinies = fallback.filter((s) => s.pokemonId !== pokemonId);
      }
      return NextResponse.json({ success: true, message: "Deleted successfully (local)" });
    }
  } catch (error: any) {
    console.error("Error deleting owned pokemon:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
