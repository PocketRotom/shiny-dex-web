"use client";

import React from "react";
import { DexFilterState, PokemonType, Trainer, Game } from "@/lib/types";
import { TYPE_COLORS } from "@/lib/colors";
import { Search, LayoutGrid, Table, X, User, Gamepad2, Edit3 } from "lucide-react";

interface DexFiltersProps {
  filters: DexFilterState;
  onChange: (filters: DexFilterState) => void;
  totalFiltered: number;
  trainers: Trainer[];
  games: Game[];
  onOpenBulkEdit: () => void;
}

const ALL_TYPES: PokemonType[] = [
  "normal", "fire", "water", "grass", "electric", "ice",
  "fighting", "poison", "ground", "flying", "psychic", "bug",
  "rock", "ghost", "dragon", "steel", "dark", "fairy", "stellar",
];

const GENERATIONS = [
  { id: 1, label: "Gen 1 (Kanto)" },
  { id: 2, label: "Gen 2 (Johto)" },
  { id: 3, label: "Gen 3 (Hoenn)" },
  { id: 4, label: "Gen 4 (Sinnoh)" },
  { id: 5, label: "Gen 5 (Unova)" },
  { id: 6, label: "Gen 6 (Kalos)" },
  { id: 7, label: "Gen 7 (Alola)" },
  { id: 8, label: "Gen 8 (Galar/Hisui)" },
  { id: 9, label: "Gen 9 (Paldea)" },
];

export function DexFilters({
  filters,
  onChange,
  totalFiltered,
  trainers,
  games,
  onOpenBulkEdit,
}: DexFiltersProps) {
  const toggleGeneration = (gen: number) => {
    const next = filters.generations.includes(gen)
      ? filters.generations.filter((g) => g !== gen)
      : [...filters.generations, gen];
    onChange({ ...filters, generations: next });
  };

  const toggleType = (t: PokemonType) => {
    const next = filters.types.includes(t)
      ? filters.types.filter((type) => type !== t)
      : [...filters.types, t];
    onChange({ ...filters, types: next });
  };

  const clearAllFilters = () => {
    onChange({
      search: "",
      generations: [],
      types: [],
      trainer: "all",
      game: "all",
      status: "all",
      viewMode: filters.viewMode,
    });
  };

  const hasActiveFilters =
    filters.search ||
    filters.generations.length > 0 ||
    filters.types.length > 0 ||
    filters.trainer !== "all" ||
    filters.game !== "all" ||
    filters.status !== "all";

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3.5">
      {/* Row 1: Search Input & View Toggle */}
      <div className="flex flex-col sm:flex-row items-center gap-3">
        {/* Search Input */}
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by Pokémon name or #dex number (e.g. Charizard or 0006)..."
            value={filters.search}
            onChange={(e) => onChange({ ...filters, search: e.target.value })}
            className="w-full bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 pl-10 pr-4 py-2.5 rounded-2xl text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400 transition-colors"
          />
          {filters.search && (
            <button
              onClick={() => onChange({ ...filters, search: "" })}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Bulk Edit Button & View Mode Toggle */}
        <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto justify-between sm:justify-end">
          <button
            onClick={onOpenBulkEdit}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-700 dark:text-amber-400 font-bold text-xs shadow-sm transition-all active:scale-95"
            title="Bulk Edit Pokémon Status, Trainer or Game"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Bulk Edit</span>
          </button>

          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
            <button
              onClick={() => onChange({ ...filters, viewMode: "grid" })}
              className={`p-2 rounded-xl transition-all ${
                filters.viewMode === "grid"
                  ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm"
                  : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
              title="Grid View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => onChange({ ...filters, viewMode: "table" })}
              className={`p-2 rounded-xl transition-all ${
                filters.viewMode === "table"
                  ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm"
                  : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
              title="Table View"
            >
              <Table className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Row 2: Trainer (OT) and Origin Game Dropdowns */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* Trainer / OT Filter */}
        <div className="flex items-center gap-2 bg-slate-100/70 dark:bg-slate-800/60 p-2 rounded-2xl border border-slate-200/80 dark:border-slate-700/60">
          <User className="w-4 h-4 text-amber-500 ml-1.5 shrink-0" />
          <div className="flex-1 min-w-0">
            <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider leading-none mb-1">
              Trainer (OT)
            </label>
            <select
              value={filters.trainer}
              onChange={(e) => onChange({ ...filters, trainer: e.target.value })}
              className="w-full bg-transparent text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-none cursor-pointer"
            >
              <option value="all">All Trainers</option>
              <optgroup label="Saved Trainer Profiles">
                {trainers.filter((t) => t.id > 0).map((t) => (
                  <option key={t.id} value={String(t.id)}>
                    OT: {t.name} {t.trainerIdCode ? `#${t.trainerIdCode}` : ""} {t.game?.abbreviation ? `(${t.game.abbreviation})` : ""}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Special Options">
                <option value="-1">Others / Unknown Trainer</option>
                <option value="0">Event / Distribution</option>
              </optgroup>
            </select>
          </div>
          {filters.trainer !== "all" && (
            <button
              onClick={() => onChange({ ...filters, trainer: "all" })}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 mr-1"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Game Filter */}
        <div className="flex items-center gap-2 bg-slate-100/70 dark:bg-slate-800/60 p-2 rounded-2xl border border-slate-200/80 dark:border-slate-700/60">
          <Gamepad2 className="w-4 h-4 text-indigo-500 ml-1.5 shrink-0" />
          <div className="flex-1 min-w-0">
            <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider leading-none mb-1">
              Origin Game
            </label>
            <select
              value={filters.game}
              onChange={(e) => onChange({ ...filters, game: e.target.value })}
              className="w-full bg-transparent text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-none cursor-pointer"
            >
              <option value="all">All Origin Games</option>
              {games.map((g) => (
                <option key={g.id} value={g.abbreviation}>
                  {g.abbreviation} • {g.name}
                </option>
              ))}
            </select>
          </div>
          {filters.game !== "all" && (
            <button
              onClick={() => onChange({ ...filters, game: "all" })}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 mr-1"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Row 3: Ownership Status Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs">
        <span className="text-slate-400 font-bold uppercase text-[10px] mr-1 shrink-0">
          Status:
        </span>
        {[
          { id: "all", label: "All" },
          { id: "caught", label: "Caught (Any)" },
          { id: "good", label: "Good" },
          { id: "meh", label: "Meh" },
          { id: "not_mine", label: "Not Mine" },
          { id: "event", label: "Event" },
          { id: "missing", label: "Missing" },
          { id: "locked", label: "Shiny Locked" },
        ].map((item) => {
          const isSelected = filters.status === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onChange({ ...filters, status: item.id as any })}
              className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all ${
                isSelected
                  ? "bg-slate-900 text-white dark:bg-amber-400 dark:text-slate-950 shadow-sm scale-105"
                  : "bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Row 4: Generation Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs">
        <span className="text-slate-400 font-bold uppercase text-[10px] mr-1 shrink-0">
          Gen:
        </span>
        {GENERATIONS.map((gen) => {
          const isSelected = filters.generations.includes(gen.id);
          return (
            <button
              key={gen.id}
              onClick={() => toggleGeneration(gen.id)}
              className={`px-2.5 py-1 rounded-xl font-semibold whitespace-nowrap border transition-all ${
                isSelected
                  ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                  : "bg-slate-100 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700/60 hover:border-slate-400"
              }`}
            >
              {gen.label.split(" ")[0]} {gen.label.split(" ")[1]}
            </button>
          );
        })}
      </div>

      {/* Row 5: Type Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs">
        <span className="text-slate-400 font-bold uppercase text-[10px] mr-1 shrink-0">
          Type:
        </span>
        {ALL_TYPES.map((t) => {
          const isSelected = filters.types.includes(t);
          const cfg = TYPE_COLORS[t] || { bg: "bg-slate-600", text: "text-white", border: "border-slate-500", hex: "#64748b", borderHex: "#475569", textColor: "#FFFFFF" };
          return (
            <button
              key={t}
              onClick={() => toggleType(t)}
              style={
                isSelected
                  ? {
                      backgroundColor: cfg.hex,
                      borderColor: cfg.borderHex,
                      color: cfg.textColor,
                    }
                  : undefined
              }
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full uppercase text-[10px] font-bold whitespace-nowrap transition-all border ${
                isSelected
                  ? "ring-2 ring-amber-400 scale-105 shadow-sm font-black"
                  : "bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-700 hover:border-slate-400 shadow-xs"
              }`}
            >
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0 shadow-xs"
                style={{ backgroundColor: cfg.hex }}
              />
              <span>{t}</span>
            </button>
          );
        })}
      </div>

      {/* Row 6: Result Count & Clear Filters */}
      <div className="flex items-center justify-between pt-1 border-t border-slate-100 dark:border-slate-800/60 text-xs text-slate-500 dark:text-slate-400">
        <span>
          Showing <strong className="text-slate-900 dark:text-white font-bold">{totalFiltered}</strong> Pokémon
        </span>
        {hasActiveFilters && (
          <button
            onClick={clearAllFilters}
            className="text-amber-600 dark:text-amber-400 hover:underline font-bold"
          >
            Clear all filters
          </button>
        )}
      </div>
    </div>
  );
}
