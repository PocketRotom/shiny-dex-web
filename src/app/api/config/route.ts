import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

const DEFAULT_CONFIGS = {
  theme: "dark",
  default_view: "boxes",
  pokemon_per_box: "30",
  show_shiny_locked: "true",
};

export async function GET() {
  try {
    const configs = await prisma.appConfig.findMany();
    const configMap: Record<string, string> = {};
    configs.forEach((c) => {
      configMap[c.key] = c.value;
    });
    return NextResponse.json({ success: true, data: configMap });
  } catch (error: any) {
    return NextResponse.json({
      success: true,
      data: DEFAULT_CONFIGS,
      isFallback: true,
    });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { key, value, description } = body;

    if (!key) {
      return NextResponse.json(
        { success: false, error: "Config key is required" },
        { status: 400 }
      );
    }

    try {
      const config = await prisma.appConfig.upsert({
        where: { key },
        update: { value: String(value), description },
        create: { key, value: String(value), description },
      });
      return NextResponse.json({ success: true, data: config });
    } catch (dbErr) {
      return NextResponse.json({
        success: true,
        data: { key, value: String(value), description },
        isFallback: true,
      });
    }
  } catch (error: any) {
    console.error("Error updating config:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
