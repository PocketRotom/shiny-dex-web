"use client";

import { useState, useEffect, useMemo, useDeferredValue } from "react";
import { Pokemon, OwnedPokemon, DexFilterState } from "@/lib/types";
import { ALL_POKEMON } from "@/lib/pokemonData";
import { DexFilters } from "@/components/dex/DexFilters";
import { DexCard } from "@/components/dex/DexCard";
import { TypeBadge } from "@/components/dex/TypeBadge";
import { PokemonModal } from "@/components/modals/PokemonModal";
import { BulkEditModal } from "@/components/modals/BulkEditModal";
import { STATUS_COLORS, formatStatusLabel } from "@/lib/colors";
import { useShinyDex } from "@/context/ShinyDexContext";
import { Loader2, Sparkles, Lock, Check, ChevronDown } from "lucide-react";
import Image from "next/image";

const PAGE_SIZE = 72;

export default function DexPage() {
  const {
    trainers,
    games,
    loading,
    ownedMap,
    saveOwned,
    deleteOwned,
    bulkUpdateOwned,
  } = useShinyDex();

  // Filters State
  const [filters, setFilters] = useState<DexFilterState>({
    search: "",
    generations: [],
    types: [],
    trainer: "all",
    game: "all",
    status: "all",
    viewMode: "grid",
  });

  // Display Limit for fast progressive rendering
  const [displayCount, setDisplayCount] = useState<number>(PAGE_SIZE);

  // Deferred search & filter values to keep input responsive at 60fps
  const deferredSearch = useDeferredValue(filters.search);
  const deferredGenerations = useDeferredValue(filters.generations);
  const deferredTypes = useDeferredValue(filters.types);
  const deferredTrainer = useDeferredValue(filters.trainer);
  const deferredGame = useDeferredValue(filters.game);
  const deferredStatus = useDeferredValue(filters.status);

  // Reset display count when filters change
  useEffect(() => {
    setDisplayCount(PAGE_SIZE);
  }, [
    deferredSearch,
    deferredGenerations,
    deferredTypes,
    deferredTrainer,
    deferredGame,
    deferredStatus,
  ]);

  // Modal State
  const [selectedPokemon, setSelectedPokemon] = useState<Pokemon | null>(null);
  const [selectedOwned, setSelectedOwned] = useState<OwnedPokemon | undefined>(undefined);
  const [showModal, setShowModal] = useState(false);
  const [showBulkModal, setShowBulkModal] = useState(false);

  const userTrainerNames = useMemo(() => {
    return new Set(trainers.map((t) => t.name.toLowerCase().trim()));
  }, [trainers]);

  // Fast Memoized Filter Logic
  const filteredPokemon = useMemo(() => {
    const s = deferredSearch.toLowerCase().trim();
    const hasGen = deferredGenerations.length > 0;
    const hasType = deferredTypes.length > 0;
    const filterTrainer = deferredTrainer !== "all";
    const filterGame = deferredGame !== "all";
    const filterStatus = deferredStatus !== "all";

    return ALL_POKEMON.filter((p) => {
      // 1. Search filter
      if (s) {
        const matchesName = p.name.toLowerCase().includes(s);
        const matchesNum = p.id.includes(s) || String(p.dexNumber).includes(s);
        if (!matchesName && !matchesNum) return false;
      }

      // 2. Generation filter
      if (hasGen) {
        if (!deferredGenerations.includes(p.generation)) return false;
      }

      // 3. Type filter
      if (hasType) {
        const matchType1 = deferredTypes.includes(p.type1 as any);
        const matchType2 = p.type2 ? deferredTypes.includes(p.type2 as any) : false;
        if (!matchType1 && !matchType2) return false;
      }

      // 4. Look up owned status
      const owned = ownedMap.get(p.id);
      const isOwned = !!owned;
      const isLocked = p.isShinyLocked && !isOwned;

      // 5. Trainer (OT) filter
      if (filterTrainer) {
        if (!isOwned) return false;
        const isEvent = owned.isEventDistribution || owned.status === "event" || owned.trainerId === 0;

        if (deferredTrainer === "-1" || deferredTrainer === "others") {
          if (isEvent) return false;
          if (owned.trainerId === -1 || owned.status === "not_mine") return true;
          const otName = (owned.trainer?.name || owned.customTrainerName || "").trim().toLowerCase();
          const isUserTrainer = userTrainerNames.has(otName);
          if (isUserTrainer) return false;
          return !!owned.customTrainerName;
        } else if (deferredTrainer === "0" || deferredTrainer === "event") {
          if (!isEvent) return false;
        } else {
          const selectedTrainer = trainers.find(
            (t) => String(t.id) === deferredTrainer || t.name.toLowerCase() === deferredTrainer.toLowerCase()
          );

          if (selectedTrainer) {
            if (owned.trainerId != null && owned.trainerId === selectedTrainer.id) {
              // Direct match
            } else {
              const otName = (owned.trainer?.name || owned.customTrainerName || "").trim().toLowerCase();
              const otTid = (owned.trainer?.trainerIdCode || "").trim();
              const targetName = selectedTrainer.name.trim().toLowerCase();
              const targetTid = (selectedTrainer.trainerIdCode || "").trim();

              if (otName !== targetName) return false;
              if (targetTid && otTid && otTid !== targetTid) return false;
            }
          } else {
            const otName = (owned.trainer?.name || owned.customTrainerName || "").trim().toLowerCase();
            if (otName !== deferredTrainer.toLowerCase()) return false;
          }
        }
      }

      // 6. Origin Game filter
      if (filterGame) {
        if (!isOwned) return false;
        const gName = (owned.game?.abbreviation || "").toLowerCase();
        const targetGame = deferredGame.toLowerCase();
        if (targetGame === "xy/oras" || targetGame === "oras" || targetGame === "xy") {
          if (!gName.includes("xy") && !gName.includes("oras") && gName !== "or" && gName !== "as" && gName !== "x" && gName !== "y") return false;
        } else if (gName !== targetGame) {
          return false;
        }
      }

      // 7. Ownership Status filter
      if (filterStatus) {
        if (deferredStatus === "caught" && !isOwned) return false;
        if (deferredStatus === "missing" && isOwned) return false;
        if (deferredStatus === "locked" && !isLocked) return false;

        if (deferredStatus === "good") {
          if (owned?.status !== "good") return false;
        }
        if (deferredStatus === "meh") {
          if (owned?.status !== "meh") return false;
        }
        if (deferredStatus === "not_mine") {
          if (owned?.status !== "not_mine") return false;
        }
        if (deferredStatus === "event") {
          if (owned?.status !== "event" && !owned?.isEventDistribution) return false;
        }
      }

      return true;
    });
  }, [
    deferredSearch,
    deferredGenerations,
    deferredTypes,
    deferredTrainer,
    deferredGame,
    deferredStatus,
    ownedMap,
  ]);

  // Sliced items for rendering
  const visiblePokemon = useMemo(() => {
    return filteredPokemon.slice(0, displayCount);
  }, [filteredPokemon, displayCount]);

  const hasMore = displayCount < filteredPokemon.length;

  const handleLoadMore = () => {
    setDisplayCount((prev) => Math.min(prev + PAGE_SIZE, filteredPokemon.length));
  };

  const handleCardClick = (pokemon: Pokemon, owned?: OwnedPokemon) => {
    setSelectedPokemon(pokemon);
    setSelectedOwned(owned);
    setShowModal(true);
  };

  const handleSaveOwned = async (data: Partial<OwnedPokemon>) => {
    await saveOwned(data);
  };

  const handleDeleteOwned = async (id: string, pokemonId: string) => {
    await deleteOwned(pokemonId, id);
  };

  const handleBulkUpdate = async (pokemonIds: string[], updates: any) => {
    const res = await bulkUpdateOwned(pokemonIds, updates);
    if (!res.success) {
      throw new Error(res.error || "Failed to update pokemon");
    }
  };

  return (
    <div className="space-y-4">
      {/* Filters Bar */}
      <DexFilters
        filters={filters}
        onChange={setFilters}
        totalFiltered={filteredPokemon.length}
        trainers={trainers}
        games={games}
        onOpenBulkEdit={() => setShowBulkModal(true)}
      />

      {/* Main Grid / Table Content */}
      {loading ? (
        <div className="flex flex-col items-center justify-center min-h-[400px] bg-white/50 dark:bg-slate-900/50 rounded-3xl border border-slate-200 dark:border-slate-800">
          <Loader2 className="w-8 h-8 text-amber-500 animate-spin mb-2" />
          <span className="text-sm font-semibold text-slate-500">Loading Pokédex...</span>
        </div>
      ) : filteredPokemon.length === 0 ? (
        <div className="flex flex-col items-center justify-center min-h-[300px] bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 text-center">
          <Sparkles className="w-12 h-12 text-slate-400 mb-3" />
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200 mb-1">
            No Pokémon Match Your Filters
          </h3>
          <p className="text-sm text-slate-500 max-w-sm mb-4">
            Try adjusting your search query, clearing trainer/game/type filters, or resetting status.
          </p>
          <button
            onClick={() =>
              setFilters({
                search: "",
                generations: [],
                types: [],
                trainer: "all",
                game: "all",
                status: "all",
                viewMode: filters.viewMode,
              })
            }
            className="px-4 py-2 rounded-xl bg-amber-500 text-white text-xs font-bold shadow-md hover:bg-amber-600 transition-colors"
          >
            Reset Filters
          </button>
        </div>
      ) : filters.viewMode === "grid" ? (
        /* Card Grid View */
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4">
            {visiblePokemon.map((p) => {
              const owned = ownedMap.get(p.id);
              return (
                <DexCard
                  key={p.id}
                  pokemon={p}
                  owned={owned}
                  onClick={handleCardClick}
                />
              );
            })}
          </div>

          {/* Load More Button if results exceed initial chunk */}
          {hasMore && (
            <div className="flex flex-col items-center justify-center py-4">
              <button
                onClick={handleLoadMore}
                className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-800 dark:text-slate-200 shadow-sm hover:shadow-md transition-all active:scale-95"
              >
                <span>Show More Pokémon ({visiblePokemon.length} of {filteredPokemon.length})</span>
                <ChevronDown className="w-4 h-4 text-amber-500" />
              </button>
            </div>
          )}
        </div>
      ) : (
        /* Compact Table View */
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 dark:bg-slate-800/80 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="py-3.5 px-4 w-16 text-center">#</th>
                    <th className="py-3.5 px-4 w-16">Sprite</th>
                    <th className="py-3.5 px-4">Name</th>
                    <th className="py-3.5 px-4">Types</th>
                    <th className="py-3.5 px-4">Gen</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4">Trainer (OT)</th>
                    <th className="py-3.5 px-4">Game</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800/60 font-medium">
                  {visiblePokemon.map((p) => {
                    const owned = ownedMap.get(p.id);
                    const isOwned = !!owned;
                    const isLocked = p.isShinyLocked && !isOwned;

                    return (
                      <tr
                        key={p.id}
                        onClick={() => handleCardClick(p, owned)}
                        className={`hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer transition-colors ${
                          isOwned ? "bg-emerald-500/5 dark:bg-emerald-500/10" : ""
                        }`}
                      >
                        <td className="py-2.5 px-4 text-center font-mono text-xs text-slate-400 font-bold">
                          #{String(p.dexNumber).padStart(4, "0")}
                        </td>
                        <td className="py-2.5 px-4">
                          <div className="w-10 h-10 relative flex items-center justify-center">
                            <Image
                              src={p.shinySpriteUrl}
                              alt={p.name}
                              width={40}
                              height={40}
                              unoptimized
                              loading="lazy"
                              className={`object-contain ${
                                isOwned ? "opacity-100" : isLocked ? "opacity-35 grayscale" : "opacity-25 grayscale"
                              }`}
                            />
                          </div>
                        </td>
                        <td className="py-2.5 px-4 font-bold text-slate-900 dark:text-white">
                          {p.name}
                        </td>
                        <td className="py-2.5 px-4">
                          <div className="flex gap-1">
                            <TypeBadge type={p.type1} size="sm" />
                            {p.type2 && <TypeBadge type={p.type2} size="sm" />}
                          </div>
                        </td>
                        <td className="py-2.5 px-4 text-xs text-slate-500">
                          Gen {p.generation}
                        </td>
                        <td className="py-2.5 px-4">
                          {isOwned ? (
                            <span
                              className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full ${
                                STATUS_COLORS[owned.status || "good"]?.badge || "bg-emerald-500 text-white"
                              }`}
                            >
                              <Check className="w-3 h-3" />
                              <span>{formatStatusLabel(owned.status)}</span>
                            </span>
                          ) : isLocked ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                              <Lock className="w-3 h-3" />
                              Locked
                            </span>
                          ) : (
                            <span className="text-xs text-slate-400 font-medium">Missing</span>
                          )}
                        </td>
                        <td className="py-2.5 px-4 text-xs text-slate-700 dark:text-slate-300 truncate max-w-[140px]">
                          {isOwned ? (
                            <div>
                              <span className="font-bold">{owned.trainer?.name || owned.customTrainerName || "—"}</span>
                              {owned.trainer?.trainerIdCode && (
                                <span className="text-slate-400 text-[10px] block">
                                  #{owned.trainer?.trainerIdCode}
                                </span>
                              )}
                            </div>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td className="py-2.5 px-4 text-xs font-bold text-slate-700 dark:text-slate-300">
                          {isOwned ? (
                            <span className="px-2 py-0.5 rounded-md bg-slate-200 dark:bg-slate-800 text-[11px]">
                              {owned.game?.abbreviation || "—"}
                            </span>
                          ) : (
                            "—"
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Load More Button for Table View */}
          {hasMore && (
            <div className="flex flex-col items-center justify-center py-2">
              <button
                onClick={handleLoadMore}
                className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-800 dark:text-slate-200 shadow-sm hover:shadow-md transition-all active:scale-95"
              >
                <span>Show More Pokémon ({visiblePokemon.length} of {filteredPokemon.length})</span>
                <ChevronDown className="w-4 h-4 text-amber-500" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Pokemon Details Modal */}
      <PokemonModal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          setSelectedPokemon(null);
          setSelectedOwned(undefined);
        }}
        pokemon={selectedPokemon}
        existingOwned={selectedOwned}
        trainers={trainers}
        games={games}
        onSave={handleSaveOwned}
        onDelete={handleDeleteOwned}
      />

      {/* Bulk Edit Modal */}
      <BulkEditModal
        isOpen={showBulkModal}
        onClose={() => setShowBulkModal(false)}
        filteredPokemon={filteredPokemon}
        ownedMap={ownedMap}
        trainers={trainers}
        games={games}
        activeFilters={filters}
        onBulkUpdate={handleBulkUpdate}
      />
    </div>
  );
}
