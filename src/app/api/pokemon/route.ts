import { NextResponse } from "next/server";
import { prisma, isDatabaseConnected } from "@/lib/db";
import { ALL_POKEMON } from "@/lib/pokemonData";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const generation = searchParams.get("generation");
    const type = searchParams.get("type");
    const search = searchParams.get("search");

    const connected = await isDatabaseConnected();

    if (connected) {
      const where: any = {};
      if (generation) {
        where.generation = parseInt(generation, 10);
      }
      if (type) {
        where.OR = [
          { type1: type.toLowerCase() },
          { type2: type.toLowerCase() },
        ];
      }
      if (search) {
        where.AND = [
          {
            OR: [
              { name: { contains: search } },
              { id: { contains: search } },
            ],
          },
        ];
      }

      const pokemon = await prisma.pokemon.findMany({
        where,
        orderBy: { dexNumber: "asc" },
      });

      if (pokemon.length > 0) {
        return NextResponse.json({ success: true, data: pokemon });
      }
    }

    // Fallback to static Pokemon list
    let filtered = ALL_POKEMON;
    if (generation) {
      const genNum = parseInt(generation, 10);
      filtered = filtered.filter((p) => p.generation === genNum);
    }
    if (type) {
      const t = type.toLowerCase();
      filtered = filtered.filter(
        (p) => p.type1.toLowerCase() === t || p.type2?.toLowerCase() === t
      );
    }
    if (search) {
      const s = search.toLowerCase();
      filtered = filtered.filter(
        (p) => p.name.toLowerCase().includes(s) || p.id.includes(s)
      );
    }

    return NextResponse.json({ success: true, data: filtered });
  } catch (error: any) {
    console.error("Error fetching pokemon:", error);
    return NextResponse.json(
      { success: false, error: error.message, data: ALL_POKEMON },
      { status: 500 }
    );
  }
}
