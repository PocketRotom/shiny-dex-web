import { NextResponse } from "next/server";
import { prisma, isDatabaseConnected } from "@/lib/db";
import { parseShiniesExcel } from "@/lib/excelParser";
import { getGameByAbbreviation } from "@/lib/pokemonData";
import * as path from "path";
import * as fs from "fs";

export async function POST(request: Request) {
  try {
    let excelBuffer: Buffer;
    const contentType = request.headers.get("content-type") || "";

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const file = formData.get("file") as File | null;
      if (!file) {
        return NextResponse.json(
          { success: false, error: "No file uploaded" },
          { status: 400 }
        );
      }
      const arrayBuffer = await file.arrayBuffer();
      excelBuffer = Buffer.from(arrayBuffer);
    } else {
      // Default to reading local _Shinies.xlsx
      const excelPath = path.resolve(process.cwd(), "_Shinies.xlsx");
      if (!fs.existsSync(excelPath)) {
        return NextResponse.json(
          { success: false, error: `_Shinies.xlsx not found at ${excelPath}` },
          { status: 404 }
        );
      }
      excelBuffer = fs.readFileSync(excelPath);
    }

    const { shinies, trainers, totalCaught } = parseShiniesExcel(excelBuffer);

    const connected = await isDatabaseConnected();
    if (!connected) {
      return NextResponse.json({
        success: true,
        message: `Parsed ${trainers.length} trainers and ${totalCaught} shinies (database offline, cached in memory)`,
        trainersCount: trainers.length,
        shiniesCount: totalCaught,
      });
    }

    // Upsert Games and Trainers into DB
    const games = await prisma.game.findMany();
    const gameByAbbr = new Map(games.map((g) => [g.abbreviation.toUpperCase(), g]));
    const gameById = new Map(games.map((g) => [g.id, g]));

    const resolveDbGame = (abbr: string) => {
      if (!abbr) return null;
      const clean = abbr.trim().toUpperCase();
      if (gameByAbbr.has(clean)) return gameByAbbr.get(clean)!;
      const staticGame = getGameByAbbreviation(clean);
      if (staticGame && gameByAbbr.has(staticGame.abbreviation.toUpperCase())) {
        return gameByAbbr.get(staticGame.abbreviation.toUpperCase())!;
      }
      if (staticGame && gameById.has(staticGame.id)) {
        return gameById.get(staticGame.id)!;
      }
      return null;
    };

    const trainerMap = new Map<string, number>();

    for (const t of trainers) {
      const matchedGame = resolveDbGame(t.game);
      let trainer = await prisma.trainer.findFirst({
        where: {
          name: t.name,
          trainerIdCode: t.trainerIdCode || null,
          gameId: matchedGame ? matchedGame.id : null,
        },
      });

      if (!trainer) {
        trainer = await prisma.trainer.create({
          data: {
            name: t.name,
            trainerIdCode: t.trainerIdCode || null,
            gameId: matchedGame ? matchedGame.id : null,
          },
        });
      }

      trainerMap.set(`${t.name.toLowerCase()}_${t.game.toLowerCase()}`, trainer.id);
      if (t.game.toLowerCase() === "xy/oras" || t.game.toLowerCase() === "oras") {
        trainerMap.set(`${t.name.toLowerCase()}_oras`, trainer.id);
        trainerMap.set(`${t.name.toLowerCase()}_xy/oras`, trainer.id);
      }
      if (t.game.toLowerCase() === "xy") {
        trainerMap.set(`${t.name.toLowerCase()}_xy`, trainer.id);
        if (!trainerMap.has(`${t.name.toLowerCase()}_xy/oras`)) {
          trainerMap.set(`${t.name.toLowerCase()}_xy/oras`, trainer.id);
        }
      }
    }

    // Upsert Shinies
    let imported = 0;
    for (const s of shinies) {
      const matchedGame = resolveDbGame(s.gameAbbr);
      let resolvedTrainerId: number | null = null;
      let resolvedCustomTrainerName: string | null = null;

      if (s.isEvent || s.status === "event") {
        resolvedTrainerId = 0; // Event / Distribution
      } else if (s.status === "not_mine" || s.trainerName.toLowerCase().includes("other") || s.trainerName.toLowerCase().includes("unknown")) {
        resolvedTrainerId = -1; // Others / Unknown
      } else {
        let trainerId: number | null =
          trainerMap.get(`${s.trainerName.toLowerCase()}_${s.gameAbbr.toLowerCase()}`) ?? null;
        if (!trainerId && (s.gameAbbr.toLowerCase().includes("xy") || s.gameAbbr.toLowerCase().includes("oras"))) {
          trainerId =
            trainerMap.get(`${s.trainerName.toLowerCase()}_oras`) ??
            trainerMap.get(`${s.trainerName.toLowerCase()}_xy`) ??
            null;
        }
        if (!trainerId) {
          trainerId = trainerMap.get(s.trainerName.toLowerCase()) ?? null;
        }

        if (trainerId) {
          resolvedTrainerId = trainerId;
        } else {
          resolvedTrainerId = null;
          resolvedCustomTrainerName = s.trainerName;
        }
      }

      const existing = await prisma.ownedPokemon.findFirst({
        where: { pokemonId: s.pokemonId },
      });

      const data = {
        pokemonId: s.pokemonId,
        trainerId: resolvedTrainerId,
        customTrainerName: resolvedCustomTrainerName,
        gameId: matchedGame ? matchedGame.id : null,
        status: s.status,
        isEventDistribution: s.isEvent || resolvedTrainerId === 0,
        boxNumber: s.boxNumber,
        boxSlot: s.boxSlot,
      };

      if (existing) {
        await prisma.ownedPokemon.update({
          where: { id: existing.id },
          data,
        });
      } else {
        await prisma.ownedPokemon.create({
          data,
        });
      }
      imported++;
    }

    return NextResponse.json({
      success: true,
      message: `Successfully imported ${trainers.length} trainers and ${imported} shinies into MySQL!`,
      trainersCount: trainers.length,
      shiniesCount: imported,
    });
  } catch (error: any) {
    console.error("Error importing Excel:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
