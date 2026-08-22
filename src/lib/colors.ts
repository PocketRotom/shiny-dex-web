import { PokemonType } from "./types";

export const TYPE_COLORS: Record<PokemonType, { bg: string; text: string; border: string }> = {
  normal: { bg: "bg-[#A0A29F]", text: "text-white", border: "border-[#8a8c89]" },
  fire: { bg: "bg-[#FBA54C]", text: "text-white", border: "border-[#e08931]" },
  water: { bg: "bg-[#539DDF]", text: "text-white", border: "border-[#3b84c6]" },
  grass: { bg: "bg-[#5FBD58]", text: "text-white", border: "border-[#47a340]" },
  electric: { bg: "bg-[#F2D94E]", text: "text-gray-900", border: "border-[#d8bf34]" },
  ice: { bg: "bg-[#75D0C1]", text: "text-gray-900", border: "border-[#5cb7a8]" },
  fighting: { bg: "bg-[#D3425F]", text: "text-white", border: "border-[#ba2b48]" },
  poison: { bg: "bg-[#B763CF]", text: "text-white", border: "border-[#9d4cb5]" },
  ground: { bg: "bg-[#DA7C4D]", text: "text-white", border: "border-[#c16436]" },
  flying: { bg: "bg-[#A1BBEC]", text: "text-gray-900", border: "border-[#88a3d4]" },
  psychic: { bg: "bg-[#FA7179]", text: "text-white", border: "border-[#e1575f]" },
  bug: { bg: "bg-[#92BC2C]", text: "text-white", border: "border-[#79a317]" },
  rock: { bg: "bg-[#C9BB8A]", text: "text-gray-900", border: "border-[#b0a273]" },
  ghost: { bg: "bg-[#5F6DBC]", text: "text-white", border: "border-[#4855a3]" },
  dragon: { bg: "bg-[#0C69C8]", text: "text-white", border: "border-[#09519c]" },
  steel: { bg: "bg-[#5695A3]", text: "text-white", border: "border-[#407c8a]" },
  fairy: { bg: "bg-[#EE90E6]", text: "text-gray-900", border: "border-[#d577cd]" },
  stellar: { bg: "bg-[#4382A8]", text: "text-white", border: "border-[#2d6a8f]" },
};

export const STATUS_COLORS = {
  good: {
    label: "Obtained (Good)",
    bg: "bg-emerald-100 dark:bg-emerald-950/70",
    border: "border-emerald-400 dark:border-emerald-600",
    badge: "bg-emerald-500 text-white",
    text: "text-emerald-700 dark:text-emerald-300",
    slotBg: "bg-emerald-500/20 border-emerald-500/60 dark:bg-emerald-600/30 dark:border-emerald-500",
    dot: "bg-emerald-500",
  },
  meh: {
    label: "Obtained (Meh)",
    bg: "bg-amber-100 dark:bg-amber-950/70",
    border: "border-amber-400 dark:border-amber-600",
    badge: "bg-amber-500 text-white",
    text: "text-amber-700 dark:text-amber-300",
    slotBg: "bg-amber-400/25 border-amber-500/60 dark:bg-amber-500/30 dark:border-amber-400",
    dot: "bg-amber-500",
  },
  not_mine: {
    label: "Obtained (Not Mine)",
    bg: "bg-orange-100 dark:bg-orange-950/70",
    border: "border-orange-400 dark:border-orange-600",
    badge: "bg-orange-500 text-white",
    text: "text-orange-700 dark:text-orange-300",
    slotBg: "bg-orange-500/20 border-orange-500/60 dark:bg-orange-600/30 dark:border-orange-500",
    dot: "bg-orange-500",
  },
  event: {
    label: "Event / Distribution",
    bg: "bg-blue-100 dark:bg-blue-950/70",
    border: "border-blue-400 dark:border-blue-600",
    badge: "bg-blue-500 text-white",
    text: "text-blue-700 dark:text-blue-300",
    slotBg: "bg-blue-500/20 border-blue-500/60 dark:bg-blue-600/30 dark:border-blue-500",
    dot: "bg-blue-500",
  },
  locked: {
    label: "Shiny Locked",
    bg: "bg-zinc-200 dark:bg-zinc-800",
    border: "border-zinc-400 dark:border-zinc-700",
    badge: "bg-zinc-600 text-white",
    text: "text-zinc-600 dark:text-zinc-400",
    slotBg: "bg-zinc-300/60 border-zinc-400 dark:bg-zinc-800/80 dark:border-zinc-700",
    dot: "bg-zinc-500",
  },
  missing: {
    label: "Missing",
    bg: "bg-slate-50 dark:bg-slate-900/40",
    border: "border-slate-200 dark:border-slate-800",
    badge: "bg-slate-400 text-white",
    text: "text-slate-500 dark:text-slate-400",
    slotBg: "bg-slate-100/60 border-slate-200/70 dark:bg-slate-800/20 dark:border-slate-800/50",
    dot: "bg-slate-400",
  },
};

export const GENERATION_NAMES: Record<number, string> = {
  1: "Generation I (Kanto)",
  2: "Generation II (Johto)",
  3: "Generation III (Hoenn)",
  4: "Generation IV (Sinnoh)",
  5: "Generation V (Unova)",
  6: "Generation VI (Kalos)",
  7: "Generation VII (Alola)",
  8: "Generation VIII (Galar / Hisui)",
  9: "Generation IX (Paldea)",
};

export function formatStatusLabel(status: string | null | undefined): string {
  if (!status) return "Missing";
  const s = status.toLowerCase();
  if (s === "not_mine") return "Not Mine";
  if (s === "good") return "Good";
  if (s === "meh") return "Meh";
  if (s === "event") return "Event";
  if (s === "locked") return "Shiny Locked";
  if (s === "missing") return "Missing";
  return status.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export function getTypeBadgeClass(type: string | PokemonType): string {
  const t = type.toLowerCase() as PokemonType;
  const cfg = TYPE_COLORS[t];
  if (!cfg) return "bg-gray-400 text-white";
  return `${cfg.bg} ${cfg.text}`;
}
