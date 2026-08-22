"use client";

import React from "react";
import Image from "next/image";
import { Pokemon, OwnedPokemon } from "@/lib/types";
import { STATUS_COLORS } from "@/lib/colors";
import { Lock } from "lucide-react";

interface BoxSlotProps {
  pokemon: Pokemon;
  owned?: OwnedPokemon;
  onClick: (pokemon: Pokemon, owned?: OwnedPokemon) => void;
}

export function BoxSlot({ pokemon, owned, onClick }: BoxSlotProps) {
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

  // Extract OT, TID, and Game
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
      className={`group relative min-h-[76px] sm:min-h-[115px] md:min-h-[125px] w-full rounded-xl sm:rounded-2xl p-1 sm:p-2 flex flex-col justify-between border transition-all duration-150 active:scale-95 hover:scale-[1.03] hover:z-20 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-amber-400/50 ${
        statusConfig.slotBg
      } ${
        isOwned
          ? "shadow-sm"
          : "hover:border-slate-400 dark:hover:border-slate-600"
      }`}
      title={`${pokemon.name} (#${String(pokemon.dexNumber).padStart(4, "0")})${
        isOwned
          ? `\nOT: ${trainerName || "Unknown"}${trainerIdCode ? ` (TID: ${trainerIdCode})` : ""}\nGame: ${
              gameName || "Unknown"
            }\nStatus: ${statusConfig.label}`
          : isLocked
          ? "\nShiny Locked"
          : "\nMissing"
      }`}
    >
      {/* Top Header: Dex Number + Game Badge (Desktop only) / Status Dot */}
      <div className="w-full flex items-center justify-between gap-0.5 sm:gap-1">
        <span className="text-[8.5px] sm:text-[10px] font-mono font-bold text-slate-400 dark:text-slate-500 select-none group-hover:text-slate-900 dark:group-hover:text-slate-200">
          #{String(pokemon.dexNumber).padStart(3, "0")}
        </span>

        <div className="flex items-center gap-1">
          {/* Game Badge - Visible only on tablet / desktop (sm:inline-block), hidden on mobile */}
          {isOwned && gameName && (
            <span className="hidden sm:inline-block px-1.5 py-0.2 rounded-md bg-slate-900/10 dark:bg-slate-900/60 border border-slate-900/15 dark:border-slate-700/60 text-[9px] sm:text-[10px] font-black text-slate-700 dark:text-slate-200 tracking-tight select-none">
              {gameName}
            </span>
          )}

          {/* Status Dot */}
          {isOwned && (
            <span
              className={`w-1.5 h-1.5 sm:w-2.5 sm:h-2.5 rounded-full ${statusConfig.dot} ring-1 sm:ring-1.5 ring-white dark:ring-slate-950 shadow-sm shrink-0`}
            />
          )}

          {isLocked && (
            <span className="text-slate-400 dark:text-slate-500">
              <Lock className="w-2 h-2 sm:w-2.5 sm:h-2.5" />
            </span>
          )}
        </div>
      </div>

      {/* Pokémon Shiny Sprite */}
      <div className="relative w-full flex-1 flex items-center justify-center my-0.5 min-h-[38px] sm:min-h-[56px]">
        <Image
          src={pokemon.shinySpriteUrl}
          alt={pokemon.name}
          width={54}
          height={54}
          unoptimized
          loading="lazy"
          className={`object-contain transition-all duration-200 max-h-[38px] sm:max-h-[60px] ${
            isOwned
              ? "opacity-100 drop-shadow-md group-hover:scale-110"
              : isLocked
              ? "opacity-35 grayscale contrast-125 group-hover:opacity-60"
              : "opacity-25 grayscale group-hover:opacity-60 group-hover:grayscale-0"
          }`}
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            if (target && target.src !== pokemon.spriteUrl) {
              target.src = pokemon.spriteUrl;
            }
          }}
        />
      </div>

      {/* Bottom Info: Pokemon Name + OT/TID (OT/TID hidden on mobile) */}
      <div className="w-full flex flex-col items-center justify-end select-none">
        <span className="w-full text-center text-[9px] sm:text-[11px] font-bold text-slate-900 dark:text-slate-100 truncate px-0.5 leading-tight">
          {pokemon.name}
        </span>

        {/* OT & TID - Visible on tablet/desktop, hidden on mobile */}
        {isOwned ? (
          <div className="hidden sm:block w-full text-center text-[9px] sm:text-[10px] text-slate-600 dark:text-slate-300 truncate px-0.5 leading-tight font-medium">
            <span>{trainerName || "—"}</span>
            {trainerIdCode ? (
              <span className="text-slate-400 dark:text-slate-400 font-mono text-[8.5px] sm:text-[9.5px]">
                {" "}
                #{trainerIdCode}
              </span>
            ) : null}
          </div>
        ) : (
          <span className="hidden sm:inline text-[9px] text-slate-400 dark:text-slate-600 font-medium">
            {isLocked ? "Locked" : "—"}
          </span>
        )}
      </div>
    </button>
  );
}
