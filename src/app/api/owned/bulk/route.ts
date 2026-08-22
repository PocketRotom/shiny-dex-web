import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { parseShiniesExcel } from "@/lib/excelParser";
import * as path from "path";
import * as fs from "fs";

export const dynamic = "force-dynamic";

// Reference to shared in-memory shinies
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
        customTrainerIdCode: s.trainerIdCode || null,
        customGameName: s.gameAbbr,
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

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { pokemonIds, updates } = body;

    if (!Array.isArray(pokemonIds) || pokemonIds.length === 0) {
      return NextResponse.json(
        { success: false, error: "pokemonIds array is required and cannot be empty" },
        { status: 400 }
      );
    }

    if (!updates || typeof updates !== "object") {
      return NextResponse.json(
        { success: false, error: "updates object is required" },
        { status: 400 }
      );
    }

    // Prepare update fields
    const dataToUpdate: any = {};
    if (updates.status !== undefined) dataToUpdate.status = updates.status;
    if (updates.trainerId !== undefined) {
      dataToUpdate.trainerId = updates.trainerId ? parseInt(String(updates.trainerId), 10) : null;
      if (dataToUpdate.trainerId) dataToUpdate.customTrainerName = null;
    }
    if (updates.customTrainerName !== undefined) {
      dataToUpdate.customTrainerName = updates.customTrainerName;
      if (updates.customTrainerName) dataToUpdate.trainerId = null;
    }
    if (updates.customTrainerIdCode !== undefined) {
      dataToUpdate.customTrainerIdCode = updates.customTrainerIdCode;
    }
    if (updates.gameId !== undefined) {
      dataToUpdate.gameId = updates.gameId ? parseInt(String(updates.gameId), 10) : null;
      if (dataToUpdate.gameId) dataToUpdate.customGameName = null;
    }
    if (updates.customGameName !== undefined) {
      dataToUpdate.customGameName = updates.customGameName;
      if (updates.customGameName) dataToUpdate.gameId = null;
    }
    if (updates.isEventDistribution !== undefined) {
      dataToUpdate.isEventDistribution = !!updates.isEventDistribution;
    }

    try {
      // Execute directly in MySQL
      const result = await prisma.ownedPokemon.updateMany({
        where: {
          pokemonId: { in: pokemonIds },
        },
        data: dataToUpdate,
      });

      // Fetch the updated records with relations
      const updatedRecords = await prisma.ownedPokemon.findMany({
        where: {
          pokemonId: { in: pokemonIds },
        },
        include: { trainer: true, game: true },
      });

      return NextResponse.json({
        success: true,
        count: result.count,
        data: updatedRecords,
        message: `Successfully updated ${result.count} Pokémon`,
      });
    } catch (dbError) {
      // In-memory fallback
      const fallback = getFallbackShinies();
      let updatedCount = 0;
      const targetSet = new Set(pokemonIds);

      const updatedRecords: any[] = [];
      fallback.forEach((item) => {
        if (targetSet.has(item.pokemonId)) {
          Object.assign(item, dataToUpdate);
          updatedRecords.push(item);
          updatedCount++;
        }
      });

      return NextResponse.json({
        success: true,
        count: updatedCount,
        data: updatedRecords,
        message: `Successfully updated ${updatedCount} Pokémon (local)`,
        isFallback: true,
      });
    }
  } catch (error: any) {
    console.error("Error bulk updating owned pokemon:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
