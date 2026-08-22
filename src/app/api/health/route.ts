import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const startTime = Date.now();
    await prisma.$queryRaw`SELECT 1`;
    const latency = Date.now() - startTime;

    const [pokemonCount, ownedCount, trainersCount, gamesCount] = await Promise.all([
      prisma.pokemon.count(),
      prisma.ownedPokemon.count(),
      prisma.trainer.count(),
      prisma.game.count(),
    ]);

    return NextResponse.json({
      success: true,
      connected: true,
      latencyMs: latency,
      database: "MySQL",
      stats: {
        pokemonCount,
        ownedCount,
        trainersCount,
        gamesCount,
      },
    });
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      connected: false,
      error: error.message || "Database connection failed",
    });
  }
}
