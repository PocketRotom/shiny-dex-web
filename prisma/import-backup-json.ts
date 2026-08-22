import { PrismaClient } from "@prisma/client";
import * as fs from "fs";
import * as path from "path";
import gamesList from "../src/data/games.json";
import pokemonList from "../src/data/pokemon.json";

const prisma = new PrismaClient();

function resolveGameAbbrFromComment(comment: string): string | null {
  const norm = comment.toLowerCase().replace(/['’]/g, "").trim();

  if (norm.includes("brilliant diamond") || norm === "bd") return "BD";
  if (norm.includes("shining pearl") || norm === "sp") return "SP";
  if (norm.includes("omega ruby") || norm === "or") return "OR";
  if (norm.includes("alpha sapphire") || norm === "as") return "AS";
  if (norm.includes("ultra sun") || norm === "us") return "US";
  if (norm.includes("ultra moon") || norm === "um") return "UM";
  if (norm === "sun") return "Sun";
  if (norm === "moon") return "Moon";
  if (norm.includes("sword") || norm === "sw") return "Sw";
  if (norm.includes("shield") || norm === "sh") return "Sh";
  if (norm.includes("pikachu") || norm.includes("lgo") || norm.includes("lg pikachu") || norm.includes("lets go pikachu")) return "LGP";
  if (norm.includes("eevee") || norm.includes("lg eevee") || norm.includes("lets go eevee")) return "LGE";
  if (norm === "pla" || norm.includes("arceus")) return "PLA";
  if (norm.includes("scarlet") || norm === "sc" || norm === "sv") return "Sc";
  if (norm.includes("violet") || norm === "vi") return "Vi";
  if (norm === "plza" || norm === "lza" || norm.includes("z-a")) return "PLZA";
  if (norm === "go" || norm.includes("pokemon go")) return "GO";
  if (norm.includes("xy/oras") || norm === "oras") return "OR";
  if (norm === "xy" || norm === "x") return "X";
  if (norm === "y") return "Y";
  if (norm.includes("bdsp")) return "BD";
  if (norm.includes("ss")) return "Sw";
  if (norm.includes("sm")) return "Sun";

  return null;
}

async function main() {
  console.log("🚀 Starting ShinyDex Backup JSON Import...\n");

  const backupPath = path.resolve(process.cwd(), "shiny-dex-backup-2026-08-22.json");
  if (!fs.existsSync(backupPath)) {
    console.error(`❌ Backup file not found at: ${backupPath}`);
    process.exit(1);
  }

  const raw = fs.readFileSync(backupPath, "utf8");

  // Parse comments from the trainers array in raw JSON
  const trainerCommentMap = new Map<number, string>();
  const lines = raw.split("\n");
  let inTrainers = false;
  let curId: number | null = null;

  for (const line of lines) {
    if (line.includes('"trainers": [')) inTrainers = true;
    if (inTrainers && line.includes('"games": [')) break;
    if (inTrainers) {
      if (line.includes('"id":')) {
        const m = line.match(/"id":\s*(\d+)/);
        if (m) curId = parseInt(m[1], 10);
      }
      if (line.includes('"name":')) {
        const cm = line.match(/\/\/(.*)$/);
        if (cm && curId != null) {
          trainerCommentMap.set(curId, cm[1].trim());
        }
      }
    }
  }

  // Strip comments and parse JSON
  const cleanJson = raw.replace(/\/\/.*$/gm, "");
  const backupData = JSON.parse(cleanJson);

  // 1. Ensure all Pokémon species exist in DB
  console.log("📦 Checking Pokémon species in database...");
  const existingPokemonCount = await prisma.pokemon.count();
  if (existingPokemonCount < pokemonList.length) {
    console.log(`Seeding ${pokemonList.length} Pokémon species...`);
    for (const p of pokemonList) {
      await prisma.pokemon.upsert({
        where: { id: p.id },
        update: {
          dexNumber: p.dexNumber,
          name: p.name,
          slug: p.slug,
          type1: p.type1,
          type2: p.type2,
          generation: p.generation,
          hp: p.hp,
          attack: p.attack,
          defense: p.defense,
          spAttack: p.spAttack,
          spDefense: p.spDefense,
          speed: p.speed,
          spriteUrl: p.spriteUrl,
          shinySpriteUrl: p.shinySpriteUrl,
          isShinyLocked: p.isShinyLocked,
          isForm: p.isForm,
          formName: p.formName,
          isUnobtainable: p.isUnobtainable,
        },
        create: {
          id: p.id,
          dexNumber: p.dexNumber,
          name: p.name,
          slug: p.slug,
          type1: p.type1,
          type2: p.type2,
          generation: p.generation,
          hp: p.hp,
          attack: p.attack,
          defense: p.defense,
          spAttack: p.spAttack,
          spDefense: p.spDefense,
          speed: p.speed,
          spriteUrl: p.spriteUrl,
          shinySpriteUrl: p.shinySpriteUrl,
          isShinyLocked: p.isShinyLocked,
          isForm: p.isForm,
          formName: p.formName,
          isUnobtainable: p.isUnobtainable,
        },
      });
    }
  }

  // 2. Ensure all 42 games exist in DB
  console.log("🎮 Ensuring all 42 games are present in the database...");
  for (const g of gamesList) {
    const existing = await prisma.game.findFirst({
      where: {
        OR: [{ abbreviation: g.abbreviation }, { name: g.name }],
      },
    });

    if (existing) {
      await prisma.game.update({
        where: { id: existing.id },
        data: {
          name: g.name,
          abbreviation: g.abbreviation,
          generation: g.generation,
          console: g.console,
          color: g.color,
          isMainGame: g.isMainGame,
          sortOrder: g.sortOrder,
        },
      });
    } else {
      await prisma.game.create({
        data: {
          name: g.name,
          abbreviation: g.abbreviation,
          generation: g.generation,
          console: g.console,
          color: g.color,
          isMainGame: g.isMainGame,
          sortOrder: g.sortOrder,
        },
      });
    }
  }

  const allDbGames = await prisma.game.findMany();
  const dbGameByAbbr = new Map(allDbGames.map((g) => [g.abbreviation.toUpperCase(), g]));
  const dbGameByName = new Map(allDbGames.map((g) => [g.name.toLowerCase(), g]));

  const resolveDbGame = (str?: string | null) => {
    if (!str) return null;
    const clean = str.trim().toUpperCase();
    if (dbGameByAbbr.has(clean)) return dbGameByAbbr.get(clean)!;
    const abbr = resolveGameAbbrFromComment(str);
    if (abbr && dbGameByAbbr.has(abbr.toUpperCase())) return dbGameByAbbr.get(abbr.toUpperCase())!;
    if (dbGameByName.has(str.toLowerCase().trim())) return dbGameByName.get(str.toLowerCase().trim())!;
    return null;
  };

  // 3. Ensure System Default Trainers (id: -1 and id: 0) exist
  console.log("👤 Ensuring system default trainers (ID: -1 and 0)...");
  try {
    await prisma.$executeRawUnsafe(`SET SESSION sql_mode = CONCAT(@@sql_mode, ',NO_AUTO_VALUE_ON_ZERO')`);
    await prisma.$executeRawUnsafe(`
      INSERT INTO Trainer (id, name, createdAt) 
      VALUES (-1, 'Others / Unknown', NOW()) 
      ON DUPLICATE KEY UPDATE name = 'Others / Unknown'
    `);
    await prisma.$executeRawUnsafe(`
      INSERT INTO Trainer (id, name, createdAt) 
      VALUES (0, 'Event / Distribution', NOW()) 
      ON DUPLICATE KEY UPDATE name = 'Event / Distribution'
    `);
  } catch (e) {
    console.warn("Could not insert system trainers via raw SQL, trying Prisma upsert:", e);
    await prisma.trainer.upsert({
      where: { id: -1 },
      update: { name: "Others / Unknown" },
      create: { id: -1, name: "Others / Unknown" },
    }).catch(() => {});
    await prisma.trainer.upsert({
      where: { id: 0 },
      update: { name: "Event / Distribution" },
      create: { id: 0, name: "Event / Distribution" },
    }).catch(() => {});
  }

  // 4. Clear existing OwnedPokemon and user-created trainers to do a clean import
  console.log("🧹 Cleaning old OwnedPokemon records before fresh import...");
  await prisma.ownedPokemon.deleteMany({});
  
  console.log("🧹 Cleaning old user Trainer profiles...");
  await prisma.trainer.deleteMany({
    where: {
      id: { gt: 0 },
    },
  });

  // 5. Create User Trainer Profiles from backup JSON
  console.log("👥 Creating Trainer Profiles with updated individual games...");
  const oldTrainerIdToNewTrainer = new Map<number, any>();

  for (const t of backupData.trainers) {
    const comment = trainerCommentMap.get(t.id) || (t.game ? t.game.name : "");
    const resolvedGame = resolveDbGame(comment) || resolveDbGame(t.game?.name) || resolveDbGame(t.game?.abbreviation);

    const createdTrainer = await prisma.trainer.create({
      data: {
        name: t.name,
        trainerIdCode: t.trainerIdCode || null,
        gameId: resolvedGame ? resolvedGame.id : null,
      },
      include: { game: true },
    });

    oldTrainerIdToNewTrainer.set(t.id, createdTrainer);
    console.log(`  ✓ Created Trainer: "${t.name}" (TID: ${t.trainerIdCode || "None"}) -> Game: ${resolvedGame ? resolvedGame.name + ' (' + resolvedGame.abbreviation + ')' : "None"}`);
  }

  // 6. Import all Owned Pokémon
  console.log(`\n✨ Importing ${backupData.owned.length} owned Pokémon records...`);
  let importedCount = 0;

  for (const o of backupData.owned) {
    let resolvedTrainerId: number | null = null;
    let resolvedCustomTrainerName: string | null = null;
    let resolvedGameId: number | null = null;

    const isEvent = !!(o.isEventDistribution || o.status === "event" || (o.customTrainerName && o.customTrainerName.includes("Event")));
    const isOthers = !!(o.status === "not_mine" || (o.customTrainerName && (o.customTrainerName.includes("Other") || o.customTrainerName.includes("Unknown"))));

    if (isEvent) {
      resolvedTrainerId = 0; // Event / Distribution
      resolvedCustomTrainerName = null;
    } else if (isOthers) {
      resolvedTrainerId = -1; // Others / Unknown
      resolvedCustomTrainerName = null;
    } else if (o.trainerId && oldTrainerIdToNewTrainer.has(o.trainerId)) {
      const mappedTrainer = oldTrainerIdToNewTrainer.get(o.trainerId);
      resolvedTrainerId = mappedTrainer.id;
      resolvedCustomTrainerName = null;
      resolvedGameId = mappedTrainer.gameId;
    } else if (o.customTrainerName) {
      resolvedTrainerId = null;
      resolvedCustomTrainerName = o.customTrainerName;
    } else {
      resolvedTrainerId = -1;
      resolvedCustomTrainerName = null;
    }

    // Resolve Game if not inherited from Trainer
    if (!resolvedGameId) {
      const g = resolveDbGame(o.game?.name) || resolveDbGame(o.game?.abbreviation) || resolveDbGame(o.customGameName);
      if (g) resolvedGameId = g.id;
    }

    await prisma.ownedPokemon.create({
      data: {
        pokemonId: String(o.pokemonId),
        trainerId: resolvedTrainerId,
        customTrainerName: resolvedCustomTrainerName,
        gameId: resolvedGameId,
        status: o.status || "good",
        nickname: o.nickname || null,
        dateObtained: o.dateObtained ? new Date(o.dateObtained) : null,
        notes: o.notes || null,
        isEventDistribution: Boolean(isEvent || resolvedTrainerId === 0),
        boxNumber: o.boxNumber ? parseInt(String(o.boxNumber), 10) : null,
        boxSlot: o.boxSlot ? parseInt(String(o.boxSlot), 10) : null,
      },
    });

    importedCount++;
  }

  console.log(`\n🎉 SUCCESS! Imported ${importedCount} shinies across ${oldTrainerIdToNewTrainer.size} trainer profiles into the database!`);
}

main()
  .catch((e) => {
    console.error("❌ Import failed with error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
