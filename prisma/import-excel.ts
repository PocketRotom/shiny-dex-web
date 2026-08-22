import { PrismaClient } from "@prisma/client";
import { parseShiniesExcel } from "../src/lib/excelParser";
import * as path from "path";
import * as fs from "fs";

const prisma = new PrismaClient();

async function main() {
  const excelPath = path.resolve(process.cwd(), "_Shinies.xlsx");
  if (!fs.existsSync(excelPath)) {
    console.error(`❌ Excel file not found at ${excelPath}`);
    process.exit(1);
  }

  console.log(`📊 Reading and parsing ${excelPath}...`);
  const { shinies, trainers, totalCaught } = parseShiniesExcel(excelPath);
  console.log(`Found ${trainers.length} trainers and ${totalCaught} shinies in Excel file.`);

  // 1. Ensure all games exist in DB
  const games = await prisma.game.findMany();
  const gameByAbbr = new Map(games.map((g) => [g.abbreviation.toUpperCase(), g]));

  // Helper to find or map game
  const resolveGame = (abbr: string) => {
    if (!abbr) return null;
    const clean = abbr.trim().toUpperCase();
    if (gameByAbbr.has(clean)) return gameByAbbr.get(clean)!;
    if (clean === "XY" || clean === "ORAS") return gameByAbbr.get("XY/ORAS") || null;
    return null;
  };

  // 2. Upsert Trainers
  console.log("Upserting trainer profiles...");
  const trainerMap = new Map<string, number>();

  for (const t of trainers) {
    const matchedGame = resolveGame(t.game);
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
          isUserTrainer: true,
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

  // 3. Clear existing OwnedPokemon if re-importing, or upsert
  console.log(`Importing ${shinies.length} shinies into database...`);
  let importedCount = 0;

  for (const s of shinies) {
    const matchedGame = resolveGame(s.gameAbbr);
    
    // Exact match on trainer name + origin game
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

    // Check if entry already exists for this Pokemon
    const existing = await prisma.ownedPokemon.findFirst({
      where: { pokemonId: s.pokemonId },
    });

    const data = {
      pokemonId: s.pokemonId,
      trainerId: trainerId,
      customTrainerName: trainerId ? null : s.trainerName,
      customTrainerIdCode: s.trainerIdCode || null,
      gameId: matchedGame ? matchedGame.id : null,
      customGameName: matchedGame ? null : s.gameAbbr,
      status: s.status,
      isEventDistribution: s.isEvent,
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

    importedCount++;
  }

  console.log(`✅ Successfully imported ${importedCount} shinies from _Shinies.xlsx!`);
}

main()
  .catch((e) => {
    console.error("❌ Import failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
