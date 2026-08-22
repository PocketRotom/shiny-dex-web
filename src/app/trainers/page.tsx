"use client";

import { useState, useMemo } from "react";
import { Trainer } from "@/lib/types";
import { TrainerModal } from "@/components/modals/TrainerModal";
import { useShinyDex } from "@/context/ShinyDexContext";
import { Users, Plus, Edit2, Trash2, Gamepad2, Sparkles, Loader2 } from "lucide-react";

export default function TrainersPage() {
  const { trainers, games, loading, createTrainer, updateTrainer, deleteTrainer } = useShinyDex();
  const [selectedTrainer, setSelectedTrainer] = useState<Trainer | null>(null);
  const [showModal, setShowModal] = useState(false);

  // Filter out system default trainers (id <= 0) and sort by most recent game first
  const userTrainers = useMemo(() => {
    return trainers
      .filter((t) => t.id > 0)
      .sort((a, b) => {
        const orderA = a.game?.sortOrder ?? -999;
        const orderB = b.game?.sortOrder ?? -999;
        if (orderB !== orderA) return orderB - orderA;
        const genA = a.game?.generation ?? 0;
        const genB = b.game?.generation ?? 0;
        if (genB !== genA) return genB - genA;
        return a.name.localeCompare(b.name);
      });
  }, [trainers]);

  // Sort games reference by most recent game first
  const sortedGames = useMemo(() => {
    return [...games].sort((a, b) => (b.sortOrder ?? 0) - (a.sortOrder ?? 0));
  }, [games]);

  const handleSaveTrainer = async (data: Partial<Trainer>) => {
    if (data.id) {
      await updateTrainer(data);
    } else {
      await createTrainer(data);
    }
  };

  const handleDeleteTrainer = async (id: number, name: string) => {
    if (!confirm(`Are you sure you want to delete trainer "${name}"? Any associated Pokémon will be moved to Others/Unknown.`)) {
      return;
    }
    await deleteTrainer(id);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <div className="flex items-center gap-2 text-amber-500 font-bold text-xs uppercase tracking-wider mb-1">
            <Users className="w-4 h-4" />
            <span>Trainer Profiles</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            Trainers & Game Saves
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage your in-game trainer profiles (OT names, Trainer IDs, and main games).
          </p>
        </div>

        <button
          onClick={() => {
            setSelectedTrainer(null);
            setShowModal(true);
          }}
          className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-amber-500 to-emerald-500 hover:from-amber-600 hover:to-emerald-600 text-white text-sm font-bold shadow-md transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Add Trainer Profile</span>
        </button>
      </div>

      {/* Trainers Grid */}
      {loading ? (
        <div className="flex flex-col items-center justify-center min-h-[300px]">
          <Loader2 className="w-8 h-8 text-amber-500 animate-spin mb-2" />
          <span className="text-sm font-semibold text-slate-500">Loading trainers...</span>
        </div>
      ) : userTrainers.length === 0 ? (
        <div className="text-center py-12 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6">
          <Users className="w-12 h-12 text-slate-400 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">No Trainers Registered</h3>
          <p className="text-sm text-slate-500 max-w-sm mx-auto mt-1 mb-4">
            Add your in-game trainer profiles to tag your caught shinies with your OT and Game.
          </p>
          <button
            onClick={() => {
              setSelectedTrainer(null);
              setShowModal(true);
            }}
            className="px-4 py-2 rounded-xl bg-amber-500 text-white text-xs font-bold shadow-md"
          >
            Create First Profile
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {userTrainers.map((t) => (
            <div
              key={t.id}
              className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center font-black text-sm">
                      {t.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="font-bold text-base text-slate-900 dark:text-white">
                        {t.name}
                      </h3>
                      {t.trainerIdCode ? (
                        <p className="text-xs font-mono text-slate-500">ID: {t.trainerIdCode}</p>
                      ) : (
                        <p className="text-xs text-slate-400">No ID set</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => {
                        setSelectedTrainer(t);
                        setShowModal(true);
                      }}
                      className="p-2 rounded-xl text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      title="Edit Profile"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteTrainer(t.id, t.name)}
                      className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                      title="Delete Profile"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Primary Game Badge */}
                {t.game && (
                  <div className="mb-4">
                    <span
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold text-white shadow-sm"
                      style={{ backgroundColor: t.game.color || "#6366f1" }}
                    >
                      <Gamepad2 className="w-3.5 h-3.5" />
                      <span>{t.game.name} ({t.game.abbreviation})</span>
                    </span>
                  </div>
                )}
              </div>

              {/* Bottom Shinies Count */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                <span className="text-slate-500 font-medium">Shinies Registered</span>
                <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  <span>{t.shinyCount || 0}</span>
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Origin Games Reference Section */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm mt-8">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
          <Gamepad2 className="w-5 h-5 text-indigo-500" />
          <span>Supported Games Reference</span>
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {sortedGames.map((g) => (
            <div
              key={g.id}
              className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/50 flex flex-col justify-between"
            >
              <div>
                <span
                  className="inline-block px-2.5 py-0.5 rounded-lg text-xs font-bold text-white mb-2"
                  style={{ backgroundColor: g.color || "#3b82f6" }}
                >
                  {g.abbreviation}
                </span>
                <h4 className="font-bold text-xs text-slate-900 dark:text-white line-clamp-2">
                  {g.name}
                </h4>
              </div>
              <span className="text-[10px] text-slate-400 mt-2 font-mono">
                {g.console} • Gen {g.generation || "Spin-off"}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Trainer Modal */}
      <TrainerModal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          setSelectedTrainer(null);
        }}
        trainer={selectedTrainer}
        games={games}
        onSave={handleSaveTrainer}
      />
    </div>
  );
}
