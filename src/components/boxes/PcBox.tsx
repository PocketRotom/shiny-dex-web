"use client";

import React, { useEffect } from "react";
import { Pokemon, OwnedPokemon } from "@/lib/types";
import { BoxSlot } from "./BoxSlot";

interface PcBoxProps {
  pokemonList: Pokemon[];
  ownedMap: Map<string, OwnedPokemon>;
  onSlotClick: (pokemon: Pokemon, owned?: OwnedPokemon) => void;
  onPrevBox?: () => void;
  onNextBox?: () => void;
}

export function PcBox({
  pokemonList,
  ownedMap,
  onSlotClick,
  onPrevBox,
  onNextBox,
}: PcBoxProps) {
  // Keyboard arrow navigation support
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        document.activeElement?.tagName === "INPUT" ||
        document.activeElement?.tagName === "SELECT" ||
        document.activeElement?.tagName === "TEXTAREA"
      ) {
        return;
      }
      if (e.key === "ArrowLeft" && onPrevBox) {
        onPrevBox();
      } else if (e.key === "ArrowRight" && onNextBox) {
        onNextBox();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onPrevBox, onNextBox]);

  // Ensure exactly 30 slots are rendered (5 rows × 6 cols)
  const slots = Array.from({ length: 30 }, (_, index) => pokemonList[index] || null);

  return (
    <div className="flex flex-col gap-4">
      {/* PC Box Grid Container */}
      <div className="bg-slate-100/80 dark:bg-slate-900/90 rounded-3xl p-3 sm:p-5 border border-slate-200 dark:border-slate-800 shadow-xl backdrop-blur-md">
        <div className="grid grid-cols-6 gap-2 sm:gap-3">
          {slots.map((pokemon, idx) => {
            if (!pokemon) {
              return (
                <div
                  key={`empty-${idx}`}
                  className="min-h-[76px] sm:min-h-[115px] md:min-h-[125px] w-full rounded-xl sm:rounded-2xl border border-dashed border-slate-200 dark:border-slate-800/60 bg-slate-50/50 dark:bg-slate-950/20 flex items-center justify-center text-xs text-slate-400 select-none"
                >
                  —
                </div>
              );
            }

            const owned = ownedMap.get(pokemon.id);
            return (
              <BoxSlot
                key={pokemon.id}
                pokemon={pokemon}
                owned={owned}
                onClick={onSlotClick}
              />
            );
          })}
        </div>
      </div>

      {/* Status Legend / Key */}
      <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 py-2 px-4 rounded-2xl bg-white/70 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800/60 text-xs text-slate-600 dark:text-slate-400">
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-md bg-emerald-500 shadow-sm" />
          <span>Obtained (Good)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-md bg-amber-400 shadow-sm" />
          <span>Obtained (Meh)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-md bg-orange-500 shadow-sm" />
          <span>Obtained (Not Mine)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-md bg-blue-500 shadow-sm" />
          <span>Event / Distribution</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-md bg-zinc-500 shadow-sm" />
          <span>Shiny Locked</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-md bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700" />
          <span>Missing</span>
        </div>
      </div>
    </div>
  );
}
