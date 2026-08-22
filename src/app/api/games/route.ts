import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { ALL_GAMES } from "@/lib/pokemonData";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const games = await prisma.game.findMany({
      orderBy: { sortOrder: "asc" },
    });
    if (games.length > 0) {
      return NextResponse.json({ success: true, data: games });
    }
    return NextResponse.json({ success: true, data: ALL_GAMES });
  } catch (error: any) {
    return NextResponse.json({ success: true, data: ALL_GAMES });
  }
}
