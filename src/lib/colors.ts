import { PokemonType } from "./types";

export interface TypeColorConfig {
  bg: string;
  text: string;
  border: string;
  hex: string;
  borderHex: string;
  textColor: string;
}

export const TYPE_COLORS: Record<PokemonType, TypeColorConfig> = {
  normal: { bg: "bg-[#9FA19F]", text: "text-white", border: "border-[#858785]", hex: "#9FA19F", borderHex: "#858785", textColor: "#FFFFFF" },
  fire: { bg: "bg-[#E66D1C]", text: "text-white", border: "border-[#C7580F]", hex: "#E66D1C", borderHex: "#C7580F", textColor: "#FFFFFF" },
  water: { bg: "bg-[#438CD4]", text: "text-white", border: "border-[#2D74BA]", hex: "#438CD4", borderHex: "#2D74BA", textColor: "#FFFFFF" },
  grass: { bg: "bg-[#4FA847]", text: "text-white", border: "border-[#3A8E33]", hex: "#4FA847", borderHex: "#3A8E33", textColor: "#FFFFFF" },
  electric: { bg: "bg-[#E5C522]", text: "text-slate-950", border: "border-[#C9A90F]", hex: "#E5C522", borderHex: "#C9A90F", textColor: "#0F172A" },
  ice: { bg: "bg-[#55BFB0]", text: "text-slate-950", border: "border-[#3DA596]", hex: "#55BFB0", borderHex: "#3DA596", textColor: "#0F172A" },
  fighting: { bg: "bg-[#C4324F]", text: "text-white", border: "border-[#A31E39]", hex: "#C4324F", borderHex: "#A31E39", textColor: "#FFFFFF" },
  poison: { bg: "bg-[#A74DBF]", text: "text-white", border: "border-[#8933A0]", hex: "#A74DBF", borderHex: "#8933A0", textColor: "#FFFFFF" },
  ground: { bg: "bg-[#C96B3B]", text: "text-white", border: "border-[#A85124]", hex: "#C96B3B", borderHex: "#A85124", textColor: "#FFFFFF" },
  flying: { bg: "bg-[#7E9FE0]", text: "text-white", border: "border-[#5E81C4]", hex: "#7E9FE0", borderHex: "#5E81C4", textColor: "#FFFFFF" },
  psychic: { bg: "bg-[#EE535C]", text: "text-white", border: "border-[#CE353E]", hex: "#EE535C", borderHex: "#CE353E", textColor: "#FFFFFF" },
  bug: { bg: "bg-[#80A820]", text: "text-white", border: "border-[#648812]", hex: "#80A820", borderHex: "#648812", textColor: "#FFFFFF" },
  rock: { bg: "bg-[#B0A16D]", text: "text-slate-950", border: "border-[#918351]", hex: "#B0A16D", borderHex: "#918351", textColor: "#0F172A" },
  ghost: { bg: "bg-[#5864B0]", text: "text-white", border: "border-[#3E4A94]", hex: "#5864B0", borderHex: "#3E4A94", textColor: "#FFFFFF" },
  dragon: { bg: "bg-[#0C69C8]", text: "text-white", border: "border-[#084D94]", hex: "#0C69C8", borderHex: "#084D94", textColor: "#FFFFFF" },
  steel: { bg: "bg-[#4B8593]", text: "text-white", border: "border-[#326976]", hex: "#4B8593", borderHex: "#326976", textColor: "#FFFFFF" },
  dark: { bg: "bg-[#5B4739]", text: "text-white", border: "border-[#3F2F24]", hex: "#5B4739", borderHex: "#3F2F24", textColor: "#FFFFFF" },
  fairy: { bg: "bg-[#DF75D6]", text: "text-slate-950", border: "border-[#BE54B5]", hex: "#DF75D6", borderHex: "#BE54B5", textColor: "#0F172A" },
  stellar: { bg: "bg-[#3B7396]", text: "text-white", border: "border-[#255675]", hex: "#3B7396", borderHex: "#255675", textColor: "#FFFFFF" },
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
