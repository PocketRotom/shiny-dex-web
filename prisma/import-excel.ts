import { PrismaClient } from "@prisma/client";
import { parseShiniesExcel } from "../src/lib/excelParser";
import { getGameByAbbreviation } from "../src/lib/pokemonData";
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

  // 1. Fetch all games from DB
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

  // 2. Upsert Trainers
  console.log("Upserting trainer profiles...");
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
    if (matchedGame) {
      trainerMap.set(`${t.name.toLowerCase()}_${matchedGame.abbreviation.toLowerCase()}`, trainer.id);
    }
  }

  // 3. Import Shinies
  console.log(`Importing ${shinies.length} shinies into database...`);
  let importedCount = 0;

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
      if (!trainerId && matchedGame) {
        trainerId =
          trainerMap.get(`${s.trainerName.toLowerCase()}_${matchedGame.abbreviation.toLowerCase()}`) ?? null;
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

    // Check if entry already exists for this Pokemon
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
