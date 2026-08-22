import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const startTime = Date.now();
    const versionRes: any = await prisma.$queryRaw`SELECT VERSION() as version`;
    const latency = Date.now() - startTime;

    const rawVersion = versionRes?.[0]?.version || "";
    const isMariaDB = rawVersion.toLowerCase().includes("mariadb");
    const dbType = isMariaDB ? `MariaDB (${rawVersion})` : rawVersion ? `MySQL (${rawVersion})` : "MariaDB / MySQL";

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
      database: dbType,
      rawVersion,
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
