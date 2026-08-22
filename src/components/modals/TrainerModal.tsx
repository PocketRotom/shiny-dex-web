"use client";

import React, { useState, useEffect } from "react";
import { Trainer, Game } from "@/lib/types";
import { X, Check } from "lucide-react";

interface TrainerModalProps {
  isOpen: boolean;
  onClose: () => void;
  trainer: Trainer | null;
  games: Game[];
  onSave: (data: Partial<Trainer>) => Promise<void>;
}

export function TrainerModal({
  isOpen,
  onClose,
  trainer,
  games,
  onSave,
}: TrainerModalProps) {
  const [name, setName] = useState("");
  const [trainerIdCode, setTrainerIdCode] = useState("");
  const [gameId, setGameId] = useState<string>("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (trainer) {
      setName(trainer.name);
      setTrainerIdCode(trainer.trainerIdCode || "");
      setGameId(trainer.gameId ? String(trainer.gameId) : "");
    } else {
      setName("");
      setTrainerIdCode("");
      setGameId(games.length > 0 ? String(games[0].id) : "");
    }
  }, [isOpen, trainer, games]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      await onSave({
        id: trainer?.id,
        name: name.trim(),
        trainerIdCode: trainerIdCode.trim() || null,
        gameId: gameId ? parseInt(gameId, 10) : null,
      });
      onClose();
    } catch (err) {
      console.error("Failed to save trainer:", err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            {trainer ? "Edit Trainer Profile" : "New Trainer Profile"}
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              Trainer Name (OT) *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Joao, Ruby, Lillie..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm py-2 px-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              Trainer ID Code (TID)
            </label>
            <input
              type="text"
              placeholder="e.g. 38599 or 979740"
              value={trainerIdCode}
              onChange={(e) => setTrainerIdCode(e.target.value)}
              className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm py-2 px-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              Primary Game
            </label>
            <select
              value={gameId}
              onChange={(e) => setGameId(e.target.value)}
              className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm py-2 px-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400"
            >
              <option value="">None / Multiple</option>
              {games.map((g) => (
                <option key={g.id} value={String(g.id)}>
                  {g.name} ({g.abbreviation})
                </option>
              ))}
            </select>
          </div>

          <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-200 dark:border-slate-800">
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
              <span>{trainer ? "Update Profile" : "Create Profile"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
