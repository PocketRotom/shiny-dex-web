import { PrismaClient } from "@prisma/client";
import pokemonList from "../src/data/pokemon.json";
import gamesList from "../src/data/games.json";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting database seeding...");

  // Seed Games
  console.log(`Seeding ${gamesList.length} games...`);
  for (const game of gamesList) {
    const existing = await prisma.game.findFirst({
      where: {
        OR: [
          { abbreviation: game.abbreviation },
          { name: game.name },
        ],
      },
    });

    if (existing) {
      await prisma.game.update({
        where: { id: existing.id },
        data: {
          name: game.name,
          abbreviation: game.abbreviation,
          generation: game.generation,
          console: game.console,
          color: game.color,
          isMainGame: game.isMainGame,
          sortOrder: game.sortOrder,
        },
      });
    } else {
      await prisma.game.create({
        data: {
          name: game.name,
          abbreviation: game.abbreviation,
          generation: game.generation,
          console: game.console,
          color: game.color,
          isMainGame: game.isMainGame,
          sortOrder: game.sortOrder,
        },
      });
    }
  }

  // Seed Pokémon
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

  // Seed System Trainers (Others / Unknown = -1, Event / Distribution = 0)
  console.log("Seeding system default trainers (-1 and 0)...");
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
  } catch (err) {
    console.warn("Could not seed system trainers via raw query, trying Prisma fallback:", err);
    try {
      await prisma.trainer.upsert({
        where: { id: -1 },
        update: { name: "Others / Unknown" },
        create: { id: -1, name: "Others / Unknown" },
      });
      await prisma.trainer.upsert({
        where: { id: 0 },
        update: { name: "Event / Distribution" },
        create: { id: 0, name: "Event / Distribution" },
      });
    } catch (e) {
      // Ignore if database does not allow manual ID 0
    }
  }

  // Seed App Configurations
  console.log("Seeding default AppConfig settings...");
  const defaultConfigs = [
    { key: "theme", value: "dark", description: "Default theme (light/dark/system)" },
    { key: "default_view", value: "boxes", description: "Default home view (boxes/dex/stats)" },
    { key: "pokemon_per_box", value: "30", description: "Number of Pokemon per PC Box" },
    { key: "show_shiny_locked", value: "true", description: "Show shiny locked indicator on boxes" },
  ];

  for (const cfg of defaultConfigs) {
    await prisma.appConfig.upsert({
      where: { key: cfg.key },
      update: { value: cfg.value },
      create: cfg,
    });
  }

  console.log("✅ Seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
