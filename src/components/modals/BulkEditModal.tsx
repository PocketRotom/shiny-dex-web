"use client";

import React, { useState, useMemo } from "react";
import { Pokemon, OwnedPokemon, Trainer, Game, DexFilterState, TRAINER_OTHERS_ID, TRAINER_EVENT_ID } from "@/lib/types";
import { ALL_POKEMON } from "@/lib/pokemonData";
import { formatStatusLabel } from "@/lib/colors";
import { X, Sparkles, AlertCircle, Check, Loader2, Edit3 } from "lucide-react";

interface BulkEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  filteredPokemon: Pokemon[];
  ownedMap: Map<string, OwnedPokemon>;
  trainers: Trainer[];
  games: Game[];
  activeFilters: DexFilterState;
  onBulkUpdate: (pokemonIds: string[], updates: any) => Promise<void>;
}

export function BulkEditModal({
  isOpen,
  onClose,
  filteredPokemon,
  ownedMap,
  trainers,
  games,
  activeFilters,
  onBulkUpdate,
}: BulkEditModalProps) {
  // Target Scope Mode: "filtered" | "custom_generations"
  const [scopeMode, setScopeMode] = useState<"filtered" | "custom_generations">("custom_generations");
  const [selectedGenerations, setSelectedGenerations] = useState<number[]>(
    activeFilters.generations.length > 0 ? activeFilters.generations : [6, 7]
  );
  const [targetCurrentStatus, setTargetCurrentStatus] = useState<string>("all"); // "all", "good", "meh", "not_mine", "event"

  // Updates to Apply
  const [newStatus, setNewStatus] = useState<string>("meh"); // "no_change", "good", "meh", "not_mine", "event"
  const [newTrainerId, setNewTrainerId] = useState<string>("no_change");
  const [newGameId, setNewGameId] = useState<string>("no_change");

  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Compute the target Pokemon IDs that will be modified
  const targetedPokemonIds = useMemo(() => {
    let baseList: Pokemon[] = [];

    if (scopeMode === "filtered") {
      baseList = filteredPokemon;
    } else {
      baseList = ALL_POKEMON.filter((p) => {
        if (selectedGenerations.length > 0 && !selectedGenerations.includes(p.generation)) {
          return false;
        }
        return true;
      });
    }

    // Only target Pokémon that are currently owned
    const eligible = baseList.filter((p) => {
      const owned = ownedMap.get(p.id);
      if (!owned) return false;

      if (targetCurrentStatus !== "all") {
        if (targetCurrentStatus === "event") {
          if (!owned.isEventDistribution && owned.status !== "event") return false;
        } else {
          if (owned.status !== targetCurrentStatus) return false;
        }
      }
      return true;
    });

    return eligible.map((p) => p.id);
  }, [scopeMode, filteredPokemon, selectedGenerations, targetCurrentStatus, ownedMap]);

  if (!isOpen) return null;

  const toggleGen = (gen: number) => {
    setSelectedGenerations((prev) =>
      prev.includes(gen) ? prev.filter((g) => g !== gen) : [...prev, gen].sort()
    );
  };

  const handleApply = async () => {
    if (targetedPokemonIds.length === 0) {
      setErrorMsg("No owned Pokémon match the selected criteria.");
      return;
    }

    // Prepare updates
    const updates: any = {};
    let hasChanges = false;

    if (newStatus !== "no_change") {
      updates.status = newStatus;
      updates.isEventDistribution = newStatus === "event";
      hasChanges = true;
    }

    if (newTrainerId !== "no_change") {
      if (newTrainerId === "none" || newTrainerId === "-1") {
        updates.trainerId = TRAINER_OTHERS_ID;
        updates.customTrainerName = null;
      } else if (newTrainerId === "0") {
        updates.trainerId = TRAINER_EVENT_ID;
        updates.customTrainerName = null;
      } else {
        updates.trainerId = parseInt(newTrainerId, 10);
        updates.customTrainerName = null;
      }
      hasChanges = true;
    }

    if (newGameId !== "no_change") {
      if (newGameId === "none") {
        updates.gameId = null;
      } else {
        const game = games.find((g) => String(g.id) === newGameId);
        if (game) {
          updates.gameId = game.id;
        }
      }
      hasChanges = true;
    }

    if (!hasChanges) {
      setErrorMsg("Please select at least one field to change.");
      return;
    }

    try {
      setIsSaving(true);
      setErrorMsg(null);
      await onBulkUpdate(targetedPokemonIds, updates);
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to apply bulk updates.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn overflow-y-auto">
      <div
        className="relative w-full max-w-xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden my-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <Edit3 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Bulk Edit Pokémon
              </h2>
              <p className="text-xs text-slate-500">
                Batch update status, trainer, or game for multiple shinies at once
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 sm:p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {errorMsg && (
            <div className="p-3.5 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 flex items-center gap-2 text-xs font-semibold text-red-700 dark:text-red-300">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Section 1: Choose Target Scope */}
          <div className="space-y-3">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              1. Select Target Pokémon
            </label>

            {/* Scope Radios */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setScopeMode("custom_generations")}
                className={`p-3 rounded-2xl border text-left transition-all ${
                  scopeMode === "custom_generations"
                    ? "border-amber-500 bg-amber-500/10 text-slate-900 dark:text-white font-bold"
                    : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-300"
                }`}
              >
                <div className="text-xs font-bold">By Generation(s)</div>
                <div className="text-[11px] text-slate-500 font-normal">
                  e.g. Gen 6 & Gen 7
                </div>
              </button>

              <button
                type="button"
                onClick={() => setScopeMode("filtered")}
                className={`p-3 rounded-2xl border text-left transition-all ${
                  scopeMode === "filtered"
                    ? "border-amber-500 bg-amber-500/10 text-slate-900 dark:text-white font-bold"
                    : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-300"
                }`}
              >
                <div className="text-xs font-bold">Currently Filtered</div>
                <div className="text-[11px] text-slate-500 font-normal">
                  {filteredPokemon.length} Pokémon in active view
                </div>
              </button>
            </div>

            {/* Generation checkboxes if scopeMode is custom_generations */}
            {scopeMode === "custom_generations" && (
              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/60 space-y-2">
                <div className="text-[11px] font-bold text-slate-500">
                  Select Generations to include:
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((gen) => {
                    const isSelected = selectedGenerations.includes(gen);
                    return (
                      <button
                        key={gen}
                        type="button"
                        onClick={() => toggleGen(gen)}
                        className={`py-1.5 px-2 rounded-xl text-xs font-bold border transition-all ${
                          isSelected
                            ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                            : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700"
                        }`}
                      >
                        Gen {gen}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Filter by current status */}
            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                Only target Pokémon with current status:
              </label>
              <select
                value={targetCurrentStatus}
                onChange={(e) => setTargetCurrentStatus(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-400"
              >
                <option value="all">Any Current Status (All Owned)</option>
                <option value="good">🟩 Currently "Good" only</option>
                <option value="meh">🟨 Currently "Meh" only</option>
                <option value="not_mine">🟧 Currently "Not Mine" only</option>
                <option value="event">🟦 Currently "Event" only</option>
              </select>
            </div>
          </div>

          <hr className="border-slate-100 dark:border-slate-800" />

          {/* Section 2: Choose Changes to Apply */}
          <div className="space-y-4">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              2. New Values to Apply
            </label>

            {/* Change Status */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                Change Quality Status To:
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {[
                  { id: "no_change", label: "No Change", color: "text-slate-400 border-slate-200" },
                  { id: "good", label: "Good", color: "text-emerald-600 border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30" },
                  { id: "meh", label: "Meh", color: "text-amber-600 border-amber-500 bg-amber-50 dark:bg-amber-950/30" },
                  { id: "not_mine", label: "Not Mine", color: "text-orange-600 border-orange-500 bg-orange-50 dark:bg-orange-950/30" },
                  { id: "event", label: "Event", color: "text-blue-600 border-blue-500 bg-blue-50 dark:bg-blue-950/30" },
                ].map((item) => {
                  const isSelected = newStatus === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setNewStatus(item.id)}
                      className={`py-2 px-2.5 rounded-xl text-xs font-bold border transition-all ${
                        isSelected
                          ? "ring-2 ring-amber-400 border-transparent shadow-sm scale-105 " + item.color
                          : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700"
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Change Trainer */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                Change Trainer (OT) To:
              </label>
              <select
                value={newTrainerId}
                onChange={(e) => setNewTrainerId(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-medium text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-400"
              >
                <option value="no_change">-- Keep Existing Trainer --</option>
                <optgroup label="Saved Trainer Profiles">
                  {trainers.filter((t) => t.id > 0).map((t) => (
                    <option key={t.id} value={String(t.id)}>
                      OT: {t.name} {t.trainerIdCode ? `(#${t.trainerIdCode})` : ""} {t.game ? `[${t.game.name}]` : ""}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Special Options">
                  <option value="-1">Others / Unknown Trainer (ID: -1)</option>
                  <option value="0">Event / Distribution (ID: 0)</option>
                </optgroup>
              </select>
            </div>

            {/* Change Game */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                Change Origin Game To:
              </label>
              <select
                value={newGameId}
                onChange={(e) => setNewGameId(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-medium text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-400"
              >
                <option value="no_change">-- Keep Existing Game --</option>
                {games.map((g) => (
                  <option key={g.id} value={String(g.id)}>
                    {g.abbreviation} • {g.name}
                  </option>
                ))}
                <option value="none">Clear Game (Set to Unknown)</option>
              </select>
            </div>
          </div>

          {/* Target Count Preview Badge */}
          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-500 shrink-0" />
              <span className="text-xs font-bold text-slate-900 dark:text-white">
                Target: {targetedPokemonIds.length} owned Pokémon will be updated
              </span>
            </div>
            {newStatus !== "no_change" && (
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-500 text-white">
                New Status: {formatStatusLabel(newStatus)}
              </span>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleApply}
            disabled={isSaving || targetedPokemonIds.length === 0}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white text-xs font-bold shadow-md shadow-amber-500/20 transition-all active:scale-95"
          >
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Applying Updates...</span>
              </>
            ) : (
              <>
                <Check className="w-4 h-4" />
                <span>Apply Bulk Changes ({targetedPokemonIds.length})</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
