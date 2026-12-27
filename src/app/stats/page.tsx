"use client";

import { useShinyDex } from "@/context/ShinyDexContext";
import { Sparkles, Trophy, Gamepad2, Users, Loader2 } from "lucide-react";

export default function StatsPage() {
  const { stats, loading } = useShinyDex();

  if (loading || !stats) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 text-amber-500 animate-spin mb-2" />
        <span className="text-sm font-semibold text-slate-500">Calculating Statistics...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Banner: Overall Progress Card */}
      <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white border border-indigo-900/50 shadow-2xl">
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-bold mb-3">
              <Trophy className="w-3.5 h-3.5" />
              <span>National Shiny Dex Progress</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-2">
              {stats.caught} <span className="text-slate-400 text-xl font-medium">/ {stats.total} Shinies</span>
            </h1>
            <p className="text-slate-300 text-sm max-w-md">
              You have registered <strong>{stats.caught}</strong> unique shiny Pokémon species in your National Pokédex.
            </p>
          </div>

          {/* Big Progress Circle / Percentage */}
          <div className="flex flex-col items-center justify-center p-6 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-md min-w-[180px]">
            <span className="text-4xl sm:text-5xl font-black bg-gradient-to-r from-amber-300 via-emerald-300 to-teal-200 bg-clip-text text-transparent">
              {stats.completionRate}%
            </span>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest mt-1">
              Completed
            </span>
            <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden mt-3">
              <div
                className="h-full bg-gradient-to-r from-amber-400 to-emerald-400 rounded-full"
                style={{ width: `${stats.completionRate}%` }}
              />
            </div>
          </div>
        </div>

        {/* Decorative background glow */}
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* Metrics Row (Status breakdown) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        {/* Good */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-emerald-500/30 shadow-sm">
          <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 mb-1">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <span>Obtained (Good)</span>
          </div>
          <span className="text-2xl font-black text-slate-900 dark:text-white">{stats.ownedGood}</span>
        </div>

        {/* Meh */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-amber-500/30 shadow-sm">
          <div className="flex items-center gap-1.5 text-xs font-bold text-amber-600 dark:text-amber-400 mb-1">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
            <span>Obtained (Meh)</span>
          </div>
          <span className="text-2xl font-black text-slate-900 dark:text-white">{stats.ownedMeh}</span>
        </div>

        {/* Not Mine */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-orange-500/30 shadow-sm">
          <div className="flex items-center gap-1.5 text-xs font-bold text-orange-600 dark:text-orange-400 mb-1">
            <span className="w-2.5 h-2.5 rounded-full bg-orange-500" />
            <span>Not Mine</span>
          </div>
          <span className="text-2xl font-black text-slate-900 dark:text-white">{stats.ownedNotMine}</span>
        </div>

        {/* Event */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-blue-500/30 shadow-sm">
          <div className="flex items-center gap-1.5 text-xs font-bold text-blue-600 dark:text-blue-400 mb-1">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
            <span>Event Dist.</span>
          </div>
          <span className="text-2xl font-black text-slate-900 dark:text-white">{stats.event}</span>
        </div>

        {/* Missing */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500 mb-1">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-400" />
            <span>Missing</span>
          </div>
          <span className="text-2xl font-black text-slate-900 dark:text-white">{stats.missing}</span>
        </div>

        {/* Shiny Locked */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-zinc-300 dark:border-zinc-700 shadow-sm">
          <div className="flex items-center gap-1.5 text-xs font-bold text-zinc-500 mb-1">
            <span className="w-2.5 h-2.5 rounded-full bg-zinc-500" />
            <span>Shiny Locked</span>
          </div>
          <span className="text-2xl font-black text-slate-900 dark:text-white">{stats.shinyLocked}</span>
        </div>
      </div>

      {/* Generation Breakdown Card */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-amber-500" />
          <span>Generation Breakdown</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {stats.byGeneration.map((g) => (
            <div
              key={g.generation}
              className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60"
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-bold text-sm text-slate-900 dark:text-white truncate">
                  {g.name}
                </span>
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  {g.completionRate}%
                </span>
              </div>

              {/* Progress bar */}
              <div className="w-full h-2.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden mb-2">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 to-emerald-500 rounded-full"
                  style={{ width: `${g.completionRate}%` }}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                <span>{g.caught} caught</span>
                {g.shinyLocked > 0 && (
                  <span>{g.shinyLocked} shiny locked</span>
                )}
                <span>{g.total} total</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Two Column Grid: Games & Trainers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Game Breakdown */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <Gamepad2 className="w-5 h-5 text-indigo-500" />
            <span>Shinies by Origin Game</span>
          </h2>

          <div className="space-y-3">
            {[...stats.byGame]
              .sort((a, b) => b.count - a.count)
              .map((game, idx) => {
                const pct = stats.caught > 0 ? Math.round((game.count / stats.caught) * 100) : 0;
                return (
                  <div
                    key={game.gameId || idx}
                    className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/50 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-7 h-7 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-xs shrink-0">
                        #{idx + 1}
                      </div>
                      <span
                        className="px-2.5 py-1 rounded-xl text-xs font-black text-white shrink-0 shadow-sm"
                        style={{ backgroundColor: game.color }}
                      >
                        {game.gameAbbr}
                      </span>
                      <span className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate">
                        {game.gameName}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-sm font-bold text-slate-900 dark:text-white">
                        {game.count}
                      </span>
                      <span className="text-xs text-slate-400">({pct}%)</span>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>

        {/* Trainer Breakdown */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <Users className="w-5 h-5 text-amber-500" />
            <span>Shinies by Trainer Profile</span>
          </h2>

          <div className="space-y-3">
            {stats.byTrainer.map((t, idx) => {
              const pct = stats.caught > 0 ? Math.round((t.count / stats.caught) * 100) : 0;
              return (
                <div
                  key={idx}
                  className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/50 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-7 h-7 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold text-xs shrink-0">
                      #{idx + 1}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 truncate">
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                          {t.trainerName}
                        </h4>
                        {t.trainerIdCode && (
                          <span className="text-[10px] font-mono text-slate-400">
                            #{t.trainerIdCode}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        {t.gameAbbr && (
                          <span className="px-1.5 py-0.2 rounded bg-slate-200/80 dark:bg-slate-700 text-[9.5px] font-black text-slate-700 dark:text-slate-200">
                            {t.gameAbbr}
                          </span>
                        )}
                        <p className="text-xs text-slate-500 truncate">{t.gameName}</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-sm font-bold text-slate-900 dark:text-white">
                      {t.count}
                    </span>
                    <span className="text-xs text-slate-400">({pct}%)</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
