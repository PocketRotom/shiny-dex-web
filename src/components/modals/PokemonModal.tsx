"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { Pokemon, OwnedPokemon, Trainer, Game, TRAINER_OTHERS_ID, TRAINER_EVENT_ID } from "@/lib/types";
import { TypeBadge } from "../dex/TypeBadge";
import { X, Sparkles, Trash2, Calendar, Edit3, User, Gamepad2, Loader2 } from "lucide-react";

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
  const [trainerId, setTrainerId] = useState<string>("-1");
  const [customTrainerName, setCustomTrainerName] = useState("");
  const [gameId, setGameId] = useState<string>("");
  const [nickname, setNickname] = useState("");
  const [dateObtained, setDateObtained] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!isOpen || !pokemon) return;

    if (existingOwned) {
      const isEv = Boolean(
        existingOwned.isEventDistribution ||
        existingOwned.status === "event" ||
        existingOwned.trainerId === TRAINER_EVENT_ID ||
        existingOwned.trainerId === 0
      );
      const isOthers = Boolean(
        !isEv && (
          existingOwned.status === "not_mine" ||
          existingOwned.trainerId === TRAINER_OTHERS_ID ||
          existingOwned.trainerId === -1
        )
      );

      if (isEv) {
        setStatus("event");
        setTrainerId("0");
        setCustomTrainerName("");
      } else if (isOthers) {
        setStatus(existingOwned.status || "not_mine");
        setTrainerId("-1");
        setCustomTrainerName("");
      } else if (existingOwned.trainerId != null && existingOwned.trainerId > 0) {
        setStatus(existingOwned.status || "good");
        setTrainerId(String(existingOwned.trainerId));
        setCustomTrainerName("");
      } else if (existingOwned.customTrainerName) {
        setStatus(existingOwned.status || "good");
        setTrainerId("custom");
        setCustomTrainerName(existingOwned.customTrainerName);
      } else {
        setStatus(existingOwned.status || "good");
        setTrainerId("-1");
        setCustomTrainerName("");
      }

      setGameId(existingOwned.gameId ? String(existingOwned.gameId) : "");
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
      const userTrainers = trainers.filter((t) => t.id > 0);
      if (userTrainers.length > 0) {
        setTrainerId(String(userTrainers[0].id));
        setCustomTrainerName("");
        setGameId(userTrainers[0].gameId ? String(userTrainers[0].gameId) : (games.length > 0 ? String(games[games.length - 1].id) : ""));
      } else {
        setTrainerId("-1");
        setCustomTrainerName("");
        setGameId(games.length > 0 ? String(games[games.length - 1].id) : "");
      }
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
      let resolvedTrainerId: number | null = null;
      let resolvedCustomTrainerName: string | null = null;

      if (trainerId === "0" || trainerId === "event" || status === "event") {
        resolvedTrainerId = TRAINER_EVENT_ID;
        resolvedCustomTrainerName = null;
      } else if (trainerId === "-1" || trainerId === "others" || status === "not_mine") {
        resolvedTrainerId = TRAINER_OTHERS_ID;
        resolvedCustomTrainerName = null;
      } else if (trainerId === "custom") {
        resolvedTrainerId = null;
        resolvedCustomTrainerName = customTrainerName.trim() || "Unknown";
      } else if (trainerId != null && trainerId !== "") {
        resolvedTrainerId = parseInt(trainerId, 10);
        resolvedCustomTrainerName = null;
      }

      const isEv = status === "event" || resolvedTrainerId === TRAINER_EVENT_ID;

      const payload: Partial<OwnedPokemon> = {
        pokemonId: pokemon.id,
        status: isEv ? "event" : status,
        isEventDistribution: isEv,
        trainerId: isEv ? TRAINER_EVENT_ID : resolvedTrainerId,
        customTrainerName: isEv ? null : resolvedCustomTrainerName,
        gameId: gameId ? parseInt(gameId, 10) : null,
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

            {/* Pokemon Basic Details */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-slate-400 dark:text-slate-500">
                  #{String(pokemon.dexNumber).padStart(4, "0")}
                </span>
                {isShinyLocked && (
                  <span className="px-2 py-0.5 rounded-md bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-[10px] font-bold">
                    Shiny Locked
                  </span>
                )}
              </div>

              <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white truncate">
                {pokemon.name}
              </h2>

              <div className="flex flex-wrap gap-1.5 mt-1.5">
                <TypeBadge type={pokemon.type1} size="sm" />
                {pokemon.type2 && <TypeBadge type={pokemon.type2} size="sm" />}
              </div>

              <div className="text-[11px] text-slate-500 mt-1 font-medium">
                Generation {pokemon.generation}
              </div>
            </div>
          </div>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
          {/* Status Selection */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
              Ownership Status
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: "good", label: "Good (Mine)", color: "border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" },
                { id: "meh", label: "Meh Quality", color: "border-amber-400 bg-amber-400/10 text-amber-800 dark:text-amber-300" },
                { id: "not_mine", label: "Not Mine", color: "border-orange-500 bg-orange-500/10 text-orange-800 dark:text-orange-300" },
                { id: "event", label: "Event Shiny", color: "border-blue-500 bg-blue-500/10 text-blue-800 dark:text-blue-300" },
              ].map((opt) => (
                <button
                  type="button"
                  key={opt.id}
                  onClick={() => {
                    const newStatus = opt.id as any;
                    setStatus(newStatus);
                    if (newStatus === "event") {
                      setTrainerId("0");
                      setCustomTrainerName("");
                    } else if (newStatus === "not_mine") {
                      setTrainerId("-1");
                      setCustomTrainerName("");
                    } else if (trainerId === "0" || trainerId === "-1") {
                      const userTrainers = trainers.filter((t) => t.id > 0);
                      if (userTrainers.length > 0) {
                        setTrainerId(String(userTrainers[0].id));
                        if (userTrainers[0].gameId) {
                          setGameId(String(userTrainers[0].gameId));
                        }
                      }
                    }
                  }}
                  className={`py-2 px-2.5 rounded-xl border text-xs font-bold transition-all text-center ${
                    status === opt.id
                      ? `${opt.color} ring-2 ring-amber-400/50 shadow-sm`
                      : "border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 text-slate-600 dark:text-slate-400 hover:border-slate-300"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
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
              onChange={(e) => {
                const val = e.target.value;
                setTrainerId(val);
                if (val === "0") {
                  setStatus("event");
                } else if (val === "-1") {
                  setStatus("not_mine");
                } else if (status === "event" || status === "not_mine") {
                  setStatus("good");
                }
                const found = trainers.find((t) => String(t.id) === val);
                if (found?.gameId) {
                  setGameId(String(found.gameId));
                }
              }}
              className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm py-2 px-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400"
            >
              <optgroup label="Saved Trainer Profiles">
                {trainers.filter((t) => t.id > 0).map((t) => (
                  <option key={t.id} value={String(t.id)}>
                    {t.name} {t.trainerIdCode ? `(ID: ${t.trainerIdCode})` : ""} {t.game ? `• ${t.game.abbreviation}` : ""}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Special Options">
                <option value="-1">Others / Unknown Trainer (ID: -1)</option>
                <option value="0">Event / Distribution (ID: 0)</option>
                <option value="custom">+ Custom Trade / Friend Trainer...</option>
              </optgroup>
            </select>

            {trainerId === "custom" && (
              <input
                type="text"
                placeholder="Enter custom trainer name (e.g. Satoshi, Red)..."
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
            </select>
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
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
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
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              Notes & Encounter Details
            </label>
            <textarea
              rows={2}
              placeholder="e.g. Masuda method, 412 eggs, Caught in Moon Ball..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm py-2 px-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400 resize-none"
            />
          </div>

          {/* Footer Actions */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
            {isEditing ? (
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting || saving}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs font-bold transition-colors disabled:opacity-50"
              >
                <Trash2 className="w-4 h-4" />
                <span>Remove Shiny</span>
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
                disabled={saving || deleting}
                className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-emerald-500 hover:from-amber-600 hover:to-emerald-600 text-white text-xs font-bold shadow-md transition-all disabled:opacity-50"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>{isEditing ? "Save Changes" : "Register Shiny"}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
