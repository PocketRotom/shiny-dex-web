"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { Pokemon, OwnedPokemon, Trainer, Game } from "@/lib/types";
import { TypeBadge } from "../dex/TypeBadge";
import { STATUS_COLORS, GENERATION_NAMES } from "@/lib/colors";
import { X, Trash2, Sparkles, Check, AlertTriangle, Calendar, User, Gamepad2, FileText, Tag } from "lucide-react";

interface PokemonModalProps {
  isOpen: boolean;
  onClose: () => void;
  pokemon: Pokemon | null;
  existingOwned?: OwnedPokemon;
  trainers: Trainer[];
  games: Game[];
  onSave: (data: Partial<OwnedPokemon>) => Promise<void>;
  onDelete?: (id: string, pokemonId: string) => Promise<void>;
}

export function PokemonModal({
  isOpen,
  onClose,
  pokemon,
  existingOwned,
  trainers,
  games,
  onSave,
  onDelete,
}: PokemonModalProps) {
  const [showShiny, setShowShiny] = useState(true);
  const [status, setStatus] = useState<"good" | "meh" | "not_mine" | "event">("good");
  const [trainerId, setTrainerId] = useState<string>("user-1");
  const [customTrainerName, setCustomTrainerName] = useState("");
  const [gameId, setGameId] = useState<string>("");
  const [customGameName, setCustomGameName] = useState("");
  const [nickname, setNickname] = useState("");
  const [dateObtained, setDateObtained] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!isOpen || !pokemon) return;

    if (existingOwned) {
      setStatus(existingOwned.status || (existingOwned.isEventDistribution ? "event" : "good"));
      setTrainerId(
        existingOwned.trainerId
          ? String(existingOwned.trainerId)
          : existingOwned.customTrainerName
          ? "custom"
          : "others"
      );
      setCustomTrainerName(existingOwned.customTrainerName || "");
      setGameId(
        existingOwned.gameId
          ? String(existingOwned.gameId)
          : existingOwned.customGameName
          ? "custom"
          : ""
      );
      setCustomGameName(existingOwned.customGameName || "");
      setNickname(existingOwned.nickname || "");
      if (existingOwned.dateObtained) {
        const d = new Date(existingOwned.dateObtained);
        setDateObtained(d.toISOString().split("T")[0]);
      } else {
        setDateObtained("");
      }
      setNotes(existingOwned.notes || "");
    } else {
      // Default new entry
      setStatus("good");
      setTrainerId(trainers.length > 0 ? String(trainers[0].id) : "others");
      setCustomTrainerName("");
      setGameId(games.length > 0 ? String(games[games.length - 1].id) : ""); // default latest game
      setCustomGameName("");
      setNickname("");
      setDateObtained(new Date().toISOString().split("T")[0]);
      setNotes("");
    }
  }, [isOpen, pokemon, existingOwned, trainers, games]);

  if (!isOpen || !pokemon) return null;

  const isEditing = !!existingOwned;
  const isShinyLocked = pokemon.isShinyLocked;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload: Partial<OwnedPokemon> = {
        pokemonId: pokemon.id,
        status,
        isEventDistribution: status === "event",
        trainerId:
          trainerId !== "others" && trainerId !== "custom" && trainerId !== "event"
            ? parseInt(trainerId, 10)
            : null,
        customTrainerName:
          trainerId === "custom"
            ? customTrainerName
            : trainerId === "others"
            ? "Others / Unknown"
            : trainerId === "event"
            ? "Event / Distribution"
            : null,
        gameId: gameId && gameId !== "custom" ? parseInt(gameId, 10) : null,
        customGameName: gameId === "custom" ? customGameName : null,
        nickname: nickname.trim() || null,
        dateObtained: dateObtained ? new Date(dateObtained) : null,
        notes: notes.trim() || null,
      };

      await onSave(payload);
      onClose();
    } catch (err) {
      console.error("Failed to save shiny:", err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!existingOwned) return;
    if (!confirm(`Are you sure you want to remove ${pokemon.name} from your shiny dex?`)) {
      return;
    }
    setDeleting(true);
    try {
      if (onDelete) {
        await onDelete(existingOwned.id, pokemon.id);
      }
      onClose();
    } catch (err) {
      console.error("Failed to delete shiny:", err);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="relative w-full max-w-lg max-h-[90vh] bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col">
        {/* Header with Pokemon Card Preview */}
        <div className="relative px-6 pt-6 pb-4 bg-gradient-to-b from-slate-100 to-white dark:from-slate-800/80 dark:to-slate-900 border-b border-slate-200 dark:border-slate-800">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-xl text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors z-10"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-4">
            {/* Sprite with shiny toggle */}
            <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-white dark:bg-slate-950 p-2 border border-slate-200 dark:border-slate-800 shadow-inner flex items-center justify-center shrink-0">
              <Image
                src={showShiny ? pokemon.shinySpriteUrl : pokemon.spriteUrl}
                alt={pokemon.name}
                width={96}
                height={96}
                unoptimized
                className="object-contain drop-shadow-md"
              />
              <button
                type="button"
                onClick={() => setShowShiny(!showShiny)}
                className={`absolute bottom-1 right-1 p-1.5 rounded-lg text-xs font-bold transition-colors ${
                  showShiny
                    ? "bg-amber-500 text-white shadow-sm"
                    : "bg-slate-200 dark:bg-slate-800 text-slate-500"
                }`}
                title={showShiny ? "Viewing Shiny form" : "Viewing Normal form"}
              >
                <Sparkles className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Name, Number, Types */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-mono font-bold text-amber-600 dark:text-amber-400">
                  #{String(pokemon.dexNumber).padStart(4, "0")}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {GENERATION_NAMES[pokemon.generation] || `Gen ${pokemon.generation}`}
                </span>
              </div>

              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white truncate mb-2">
                {pokemon.name}
              </h2>

              <div className="flex flex-wrap gap-1.5">
                <TypeBadge type={pokemon.type1} size="sm" />
                {pokemon.type2 && <TypeBadge type={pokemon.type2} size="sm" />}
              </div>
            </div>
          </div>

          {/* Shiny-locked warning */}
          {isShinyLocked && (
            <div className="mt-3 flex items-center gap-2 p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400 text-xs">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>
                <strong>Shiny-Locked:</strong> This species is legally shiny-locked or event-exclusive in official games.
              </span>
            </div>
          )}
        </div>

        {/* Edit Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
          {/* Status Selection */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-amber-500" />
              <span>Shiny Status / Quality</span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(["good", "meh", "not_mine", "event"] as const).map((s) => {
                const cfg = STATUS_COLORS[s];
                const isSelected = status === s;
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setStatus(s)}
                    className={`py-2 px-2.5 rounded-xl text-xs font-bold border transition-all text-center ${
                      isSelected
                        ? `${cfg.badge} border-transparent shadow-md scale-105`
                        : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700/60 hover:border-slate-400"
                    }`}
                  >
                    {s === "good" && "Good"}
                    {s === "meh" && "Meh"}
                    {s === "not_mine" && "Not Mine"}
                    {s === "event" && "Event"}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Trainer Selection */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-amber-500" />
              <span>Original Trainer (OT)</span>
            </label>
            <select
              value={trainerId}
              onChange={(e) => setTrainerId(e.target.value)}
              className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm py-2 px-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400"
            >
              <optgroup label="Saved Trainer Profiles">
                {trainers.map((t) => (
                  <option key={t.id} value={String(t.id)}>
                    {t.name} {t.trainerIdCode ? `(ID: ${t.trainerIdCode})` : ""} {t.game ? `• ${t.game.abbreviation}` : ""}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Special Options">
                <option value="others">Others / Unknown Trainer</option>
                <option value="event">Event / Distribution</option>
                <option value="custom">+ Custom Trainer Name...</option>
              </optgroup>
            </select>

            {trainerId === "custom" && (
              <input
                type="text"
                placeholder="Enter custom trainer name..."
                value={customTrainerName}
                onChange={(e) => setCustomTrainerName(e.target.value)}
                className="mt-2 w-full bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm py-2 px-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            )}
          </div>

          {/* Game Selection */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <Gamepad2 className="w-3.5 h-3.5 text-amber-500" />
              <span>Origin Game</span>
            </label>
            <select
              value={gameId}
              onChange={(e) => setGameId(e.target.value)}
              className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm py-2 px-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400"
            >
              <option value="">Unknown / None</option>
              {games.map((g) => (
                <option key={g.id} value={String(g.id)}>
                  {g.name} ({g.abbreviation})
                </option>
              ))}
              <option value="custom">+ Custom Game...</option>
            </select>

            {gameId === "custom" && (
              <input
                type="text"
                placeholder="Enter custom game name (e.g. Emerald, Colosseum)..."
                value={customGameName}
                onChange={(e) => setCustomGameName(e.target.value)}
                className="mt-2 w-full bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm py-2 px-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            )}
          </div>

          {/* Nickname & Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Nickname (Optional)
              </label>
              <input
                type="text"
                placeholder={pokemon.name}
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm py-2 px-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-amber-500" />
                <span>Date Obtained</span>
              </label>
              <input
                type="date"
                value={dateObtained}
                onChange={(e) => setDateObtained(e.target.value)}
                className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm py-2 px-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-amber-500" />
              <span>Notes (Hunting method, Ball, Marks, Encounters, etc.)</span>
            </label>
            <textarea
              rows={2}
              placeholder="e.g. Masuda Method (342 eggs), Luxury Ball, Uncommon Mark..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm py-2 px-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400 resize-none"
            />
          </div>

          {/* Action Footer */}
          <div className="pt-4 flex items-center justify-between gap-3 border-t border-slate-200 dark:border-slate-800">
            {isEditing ? (
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-500/30 text-xs font-bold transition-colors disabled:opacity-50"
              >
                <Trash2 className="w-4 h-4" />
                <span>Remove</span>
              </button>
            ) : (
              <div />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-emerald-500 hover:from-amber-600 hover:to-emerald-600 text-white text-xs font-bold shadow-md transition-all disabled:opacity-50"
              >
                <Check className="w-4 h-4" />
                <span>{isEditing ? "Update Shiny" : "Register Shiny"}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
