"use client";

import React from "react";
import Image from "next/image";
import { Pokemon, OwnedPokemon } from "@/lib/types";
import { TypeBadge } from "./TypeBadge";
import { STATUS_COLORS, formatStatusLabel } from "@/lib/colors";
import { Lock, Check } from "lucide-react";

interface DexCardProps {
  pokemon: Pokemon;
  owned?: OwnedPokemon;
  onClick: (pokemon: Pokemon, owned?: OwnedPokemon) => void;
}

export const DexCard = React.memo(function DexCard({
  pokemon,
  owned,
  onClick,
}: DexCardProps) {
  const isOwned = !!owned;
  const isLocked = pokemon.isShinyLocked && !isOwned;

  let statusKey: "good" | "meh" | "not_mine" | "event" | "locked" | "missing" = "missing";
  if (isOwned) {
    if (owned.isEventDistribution || owned.status === "event") statusKey = "event";
    else if (owned.status === "meh") statusKey = "meh";
    else if (owned.status === "not_mine") statusKey = "not_mine";
    else statusKey = "good";
  } else if (isLocked) {
    statusKey = "locked";
  }

  const statusConfig = STATUS_COLORS[statusKey];
  const trainerName = isOwned
    ? owned.trainer?.name || owned.customTrainerName || ""
    : "";
  const trainerIdCode = isOwned
    ? owned.trainer?.trainerIdCode || owned.customTrainerIdCode || ""
    : "";
  const gameName = isOwned
    ? owned.game?.abbreviation || owned.customGameName || ""
    : "";

  return (
    <button
      onClick={() => onClick(pokemon, owned)}
      className={`group relative text-left w-full rounded-3xl p-3 sm:p-4 border transition-all duration-150 hover:-translate-y-1 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-amber-400 ${
        isOwned
          ? `${statusConfig.bg} ${statusConfig.border} shadow-sm`
          : isLocked
          ? "bg-slate-100/80 dark:bg-slate-900/60 border-slate-300 dark:border-slate-800"
          : "bg-white dark:bg-slate-900/80 border-slate-200 dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700"
      }`}
    >
      {/* Top Details: Dex # and Status Badge / Game Badge */}
      <div className="flex items-center justify-between gap-1 mb-1">
        <span className="text-xs font-mono font-bold text-slate-400 dark:text-slate-500">
          #{String(pokemon.dexNumber).padStart(4, "0")}
        </span>

        <div className="flex items-center gap-1">
          {isOwned && gameName && (
            <span className="px-1.5 py-0.2 rounded-md bg-slate-900/10 dark:bg-slate-900/60 border border-slate-900/10 dark:border-slate-700/60 text-[9px] font-black text-slate-700 dark:text-slate-200 tracking-tight">
              {gameName}
            </span>
          )}

          {isOwned ? (
            <span
              className={`inline-flex items-center gap-0.5 text-[9.5px] font-bold px-1.5 py-0.5 rounded-full ${statusConfig.badge}`}
            >
              <Check className="w-2.5 h-2.5" />
              <span>{formatStatusLabel(owned.status)}</span>
            </span>
          ) : isLocked ? (
            <span className="inline-flex items-center gap-0.5 text-[9.5px] font-bold px-1.5 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
              <Lock className="w-2.5 h-2.5" />
              <span>Locked</span>
            </span>
          ) : (
            <span className="text-[10px] font-semibold text-slate-400">Missing</span>
          )}
        </div>
      </div>

      {/* Pokémon Shiny Sprite Preview */}
      <div className="relative w-full h-20 sm:h-24 flex items-center justify-center my-1">
        <Image
          src={pokemon.shinySpriteUrl}
          alt={pokemon.name}
          width={84}
          height={84}
          unoptimized
          loading="lazy"
          className={`object-contain transition-all duration-200 ${
            isOwned
              ? "opacity-100 drop-shadow-md group-hover:scale-110"
              : isLocked
              ? "opacity-35 grayscale contrast-125 group-hover:opacity-60"
              : "opacity-25 grayscale group-hover:opacity-75 group-hover:grayscale-0"
          }`}
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            if (target && target.src !== pokemon.spriteUrl) {
              target.src = pokemon.spriteUrl;
            }
          }}
        />
      </div>

      {/* Pokémon Name & Types */}
      <div className="space-y-1.5 mt-1">
        <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white truncate">
          {pokemon.name}
        </h3>

        <div className="flex flex-wrap gap-1">
          <TypeBadge type={pokemon.type1} size="sm" />
          {pokemon.type2 && <TypeBadge type={pokemon.type2} size="sm" />}
        </div>

        {/* OT & TID info if owned */}
        {isOwned ? (
          <div className="pt-1.5 border-t border-slate-200/60 dark:border-slate-800/60 text-[10.5px] text-slate-600 dark:text-slate-300 truncate font-medium">
            <span className="font-semibold">{trainerName || "Unknown"}</span>
            {trainerIdCode ? (
              <span className="text-slate-400 dark:text-slate-400 font-mono text-[9.5px]">
                {" "}
                #{trainerIdCode}
              </span>
            ) : null}
          </div>
        ) : (
          <div className="pt-1.5 border-t border-slate-100 dark:border-slate-800/40 text-[10px] text-slate-400">
            {isLocked ? "Unavailable as shiny" : "Not yet obtained"}
          </div>
        )}
      </div>
    </button>
  );
});
