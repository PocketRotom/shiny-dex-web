import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { ALL_POKEMON, ALL_GAMES } from "@/lib/pokemonData";
import { GENERATION_NAMES } from "@/lib/colors";
import { parseShiniesExcel } from "@/lib/excelParser";
import * as path from "path";
import * as fs from "fs";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    let ownedList: any[] = [];
    let trainersList: any[] = [];
    let gamesList = ALL_GAMES;
    let pokemonList: { id: string; generation: number; isShinyLocked: boolean }[] = ALL_POKEMON;

    try {
      ownedList = await prisma.ownedPokemon.findMany({
        include: { trainer: true, game: true },
      });
      trainersList = await prisma.trainer.findMany({
        include: { game: true },
      });
      const dbGames = await prisma.game.findMany({ orderBy: { sortOrder: "asc" } });
      if (dbGames.length > 0) gamesList = dbGames;
      const dbPokemon = await prisma.pokemon.findMany({
        select: { id: true, generation: true, isShinyLocked: true },
      });
      if (dbPokemon.length > 0) pokemonList = dbPokemon;
    } catch (dbErr) {
      // Fallback from Excel
      const excelPath = path.resolve(process.cwd(), "_Shinies.xlsx");
      if (fs.existsSync(excelPath)) {
        const buffer = fs.readFileSync(excelPath);
        const parsed = parseShiniesExcel(buffer);
        ownedList = parsed.shinies.map((s, idx) => ({
          id: `local-${idx + 1}`,
          pokemonId: s.pokemonId,
          customTrainerName: s.trainerName,
          status: s.status,
          isEventDistribution: s.isEvent,
        }));
        trainersList = parsed.trainers.map((t, idx) => ({
          id: idx + 1,
          name: t.name,
          trainerIdCode: t.trainerIdCode,
          game: { name: t.game, abbreviation: t.game, color: "#3b82f6" },
        }));
      }
    }

    const totalPokemon = pokemonList.length;
    const caughtSet = new Set(ownedList.map((o) => o.pokemonId));
    const caughtCount = caughtSet.size;
    const completionRate = totalPokemon > 0 ? Math.round((caughtCount / totalPokemon) * 1000) / 10 : 0;

    let ownedGood = 0;
    let ownedMeh = 0;
    let ownedNotMine = 0;
    let eventCount = 0;

    ownedList.forEach((o) => {
      if (o.status === "good") ownedGood++;
      else if (o.status === "meh") ownedMeh++;
      else if (o.status === "not_mine") ownedNotMine++;
      else if (o.status === "event" || o.isEventDistribution) eventCount++;
      else ownedGood++;
    });

    const shinyLockedCount = pokemonList.filter((p) => p.isShinyLocked).length;
    const missingCount = Math.max(0, totalPokemon - caughtCount);

    // Generation breakdown (shiny locked Pokémon do not count against completion rate)
    const byGeneration = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((gen) => {
      const genPokemon = pokemonList.filter((p) => p.generation === gen);
      const genTotal = genPokemon.length;
      const genShinyLocked = genPokemon.filter((p) => p.isShinyLocked).length;
      const genObtainable = genTotal - genShinyLocked;
      const genCaught = genPokemon.filter((p) => caughtSet.has(p.id)).length;
      const genRate =
        genObtainable > 0
          ? Math.min(100, Math.round((genCaught / genObtainable) * 1000) / 10)
          : 0;
      return {
        generation: gen,
        name: GENERATION_NAMES[gen] || `Gen ${gen}`,
        total: genTotal,
        caught: genCaught,
        shinyLocked: genShinyLocked,
        completionRate: genRate,
      };
    });

    // Game breakdown
    const gameCounts = new Map<string, number>();
    let unknownGameCount = 0;
    ownedList.forEach((o) => {
      const gAbbr = o.game?.abbreviation;
      if (gAbbr) {
        gameCounts.set(gAbbr, (gameCounts.get(gAbbr) || 0) + 1);
      } else {
        unknownGameCount++;
      }
    });

    const byGame = gamesList
      .map((g) => ({
        gameId: g.id,
        gameName: g.name,
        gameAbbr: g.abbreviation,
        color: g.color || "#6366f1",
        count: gameCounts.get(g.abbreviation) || 0,
      }))
      .filter((g) => g.count > 0)
      .sort((a, b) => b.count - a.count);

    if (unknownGameCount > 0) {
      byGame.push({
        gameId: -1,
        gameName: "Unknown / Unspecified Game",
        gameAbbr: "???",
        color: "#94a3b8",
        count: unknownGameCount,
      });
      byGame.sort((a, b) => b.count - a.count);
    }

    // Trainer profile breakdown
    const trainerProfileCounts = new Map<number, number>();
    let othersCount = 0;
    let eventTrainerCount = 0;

    // Build lookup for matching trainer by name + game
    const trainerLookup = new Map<string, any>();
    trainersList.forEach((t) => {
      const gAbbr = (t.game?.abbreviation || t.game?.name || "").trim().toLowerCase();
      trainerLookup.set(`${t.name.toLowerCase()}::${gAbbr}`, t);
      if (gAbbr === "xy/oras" || gAbbr === "oras") {
        trainerLookup.set(`${t.name.toLowerCase()}::oras`, t);
        trainerLookup.set(`${t.name.toLowerCase()}::xy/oras`, t);
      }
      if (gAbbr === "xy") {
        trainerLookup.set(`${t.name.toLowerCase()}::xy`, t);
        if (!trainerLookup.has(`${t.name.toLowerCase()}::xy/oras`)) {
          trainerLookup.set(`${t.name.toLowerCase()}::xy/oras`, t);
        }
      }
    });

    ownedList.forEach((o) => {
      if (o.trainerId === 0 || o.status === "event" || o.isEventDistribution) {
        eventTrainerCount++;
        return;
      }

      if (o.trainerId === -1 || o.status === "not_mine") {
        othersCount++;
        return;
      }

      if (o.trainerId && o.trainerId > 0) {
        trainerProfileCounts.set(o.trainerId, (trainerProfileCounts.get(o.trainerId) || 0) + 1);
        return;
      }

      const tName = (o.customTrainerName || "").trim().toLowerCase();
      const gName = (o.game?.abbreviation || "").trim().toLowerCase();

      let matched = trainerLookup.get(`${tName}::${gName}`);
      if (!matched && (gName.includes("xy") || gName.includes("oras"))) {
        matched = trainerLookup.get(`${tName}::oras`) || trainerLookup.get(`${tName}::xy`);
      }
      if (!matched) {
        matched = trainersList.find((t) => t.id > 0 && t.name.toLowerCase() === tName);
      }

      if (matched) {
        trainerProfileCounts.set(matched.id, (trainerProfileCounts.get(matched.id) || 0) + 1);
      } else {
        othersCount++;
      }
    });

    const byTrainer = trainersList
      .filter((t) => t.id > 0)
      .map((t) => {
        const count = trainerProfileCounts.get(t.id) || 0;
        const gName = t.game?.name || t.game?.abbreviation || "Various";
        return {
          trainerId: t.id,
          trainerName: t.name,
          trainerIdCode: t.trainerIdCode || undefined,
          gameName: gName,
          gameAbbr: t.game?.abbreviation,
          count,
        };
      })
      .sort((a, b) => b.count - a.count);

    if (othersCount > 0) {
      byTrainer.push({
        trainerId: -1,
        trainerName: "Others / Trades",
        trainerIdCode: undefined,
        gameName: "Various Games",
        gameAbbr: "Trades",
        count: othersCount,
      });
    }

    if (eventTrainerCount > 0) {
      byTrainer.push({
        trainerId: -2,
        trainerName: "Event / Distribution",
        trainerIdCode: undefined,
        gameName: "Special Events",
        gameAbbr: "Event",
        count: eventTrainerCount,
      });
    }

    byTrainer.sort((a, b) => b.count - a.count);

    return NextResponse.json({
      success: true,
      data: {
        total: totalPokemon,
        caught: caughtCount,
        completionRate,
        ownedGood,
        ownedMeh,
        ownedNotMine,
        event: eventCount,
        missing: missingCount,
        shinyLocked: shinyLockedCount,
        byGeneration,
        byGame,
        byTrainer,
      },
    });
  } catch (error: any) {
    console.error("Error calculating stats:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
