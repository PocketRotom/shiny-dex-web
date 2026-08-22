"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";
import { OwnedPokemon, Trainer, Game, DexStats } from "@/lib/types";
import { ALL_GAMES } from "@/lib/pokemonData";

interface ShinyDexContextType {
  ownedPokemon: OwnedPokemon[];
  trainers: Trainer[];
  games: Game[];
  stats: DexStats | null;
  loading: boolean;
  isRefreshing: boolean;
  ownedMap: Map<string, OwnedPokemon>;
  refreshData: () => Promise<void>;
  saveOwned: (data: any) => Promise<{ success: boolean; data?: OwnedPokemon; error?: string }>;
  deleteOwned: (pokemonId: string, id?: string) => Promise<{ success: boolean; error?: string }>;
  bulkUpdateOwned: (pokemonIds: string[], updates: any) => Promise<{ success: boolean; data?: OwnedPokemon[]; error?: string }>;
  createTrainer: (data: any) => Promise<{ success: boolean; data?: Trainer; error?: string }>;
  updateTrainer: (data: any) => Promise<{ success: boolean; data?: Trainer; error?: string }>;
  deleteTrainer: (id: number, reassignToTrainerId?: number) => Promise<{ success: boolean; error?: string }>;
}

const ShinyDexContext = createContext<ShinyDexContextType | undefined>(undefined);

export function ShinyDexProvider({ children }: { children: React.ReactNode }) {
  const [ownedPokemon, setOwnedPokemon] = useState<OwnedPokemon[]>([]);
  const [trainers, setTrainers] = useState<Trainer[]>([]);
  const [games, setGames] = useState<Game[]>(ALL_GAMES);
  const [stats, setStats] = useState<DexStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Fast O(1) map of owned shinies by pokemonId
  const ownedMap = useMemo(() => {
    const map = new Map<string, OwnedPokemon>();
    ownedPokemon.forEach((o) => {
      map.set(o.pokemonId, o);
    });
    return map;
  }, [ownedPokemon]);

  // Initial single batch fetch on app load
  const loadAllData = useCallback(async (isInitial = false) => {
    if (!isInitial) setIsRefreshing(true);
    try {
      const [ownedRes, trainersRes, gamesRes, statsRes] = await Promise.all([
        fetch("/api/owned").then((r) => r.json()),
        fetch("/api/trainers").then((r) => r.json()),
        fetch("/api/games").then((r) => r.json()),
        fetch("/api/stats").then((r) => r.json()),
      ]);

      if (ownedRes.success) setOwnedPokemon(ownedRes.data);
      if (trainersRes.success) setTrainers(trainersRes.data);
      if (gamesRes.success) setGames(gamesRes.data);
      if (statsRes.success) setStats(statsRes.data);
    } catch (err) {
      console.error("Failed to load ShinyDex data:", err);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadAllData(true);
  }, [loadAllData]);

  const refreshData = useCallback(async () => {
    await loadAllData(false);
  }, [loadAllData]);

  // Refresh stats in background when shinies change
  const refreshStats = useCallback(async () => {
    try {
      const statsRes = await fetch("/api/stats").then((r) => r.json());
      if (statsRes.success) setStats(statsRes.data);
    } catch (e) {
      console.error("Failed to refresh stats in background:", e);
    }
  }, []);

  // Save single owned pokemon with optimistic update
  const saveOwned = useCallback(
    async (data: any) => {
      try {
        const res = await fetch("/api/owned", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
        const json = await res.json();

        if (json.success && json.data) {
          const updatedItem = json.data;
          setOwnedPokemon((prev) => {
            const idx = prev.findIndex((o) => o.pokemonId === updatedItem.pokemonId);
            if (idx >= 0) {
              const copy = [...prev];
              copy[idx] = updatedItem;
              return copy;
            }
            return [...prev, updatedItem];
          });
          refreshStats();
          return { success: true, data: updatedItem };
        }
        return { success: false, error: json.error || "Failed to save" };
      } catch (err: any) {
        return { success: false, error: err.message };
      }
    },
    [refreshStats]
  );

  // Delete owned pokemon with optimistic removal
  const deleteOwned = useCallback(
    async (pokemonId: string, id?: string) => {
      try {
        const query = id ? `id=${id}` : `pokemonId=${pokemonId}`;
        const res = await fetch(`/api/owned?${query}`, { method: "DELETE" });
        const json = await res.json();

        if (json.success) {
          setOwnedPokemon((prev) => prev.filter((o) => o.pokemonId !== pokemonId));
          refreshStats();
          return { success: true };
        }
        return { success: false, error: json.error || "Failed to delete" };
      } catch (err: any) {
        return { success: false, error: err.message };
      }
    },
    [refreshStats]
  );

  // Bulk update multiple pokemon
  const bulkUpdateOwned = useCallback(
    async (pokemonIds: string[], updates: any) => {
      try {
        const res = await fetch("/api/owned/bulk", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ pokemonIds, updates }),
        });
        const json = await res.json();

        if (json.success && Array.isArray(json.data)) {
          const updatedRecordsMap = new Map<string, OwnedPokemon>();
          json.data.forEach((r: OwnedPokemon) => updatedRecordsMap.set(r.pokemonId, r));

          setOwnedPokemon((prev) => {
            return prev.map((item) => {
              if (updatedRecordsMap.has(item.pokemonId)) {
                return updatedRecordsMap.get(item.pokemonId)!;
              }
              return item;
            });
          });
          refreshStats();
          return { success: true, data: json.data };
        }
        return { success: false, error: json.error || "Bulk update failed" };
      } catch (err: any) {
        return { success: false, error: err.message };
      }
    },
    [refreshStats]
  );

  // Trainer Mutations
  const createTrainer = useCallback(async (data: any) => {
    try {
      const res = await fetch("/api/trainers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (json.success && json.data) {
        setTrainers((prev) => [...prev, json.data]);
        return { success: true, data: json.data };
      }
      return { success: false, error: json.error || "Failed to create trainer" };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  }, []);

  const updateTrainer = useCallback(async (data: any) => {
    try {
      const res = await fetch("/api/trainers", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (json.success && json.data) {
        setTrainers((prev) => prev.map((t) => (t.id === json.data.id ? json.data : t)));
        return { success: true, data: json.data };
      }
      return { success: false, error: json.error || "Failed to update trainer" };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  }, []);

  const deleteTrainer = useCallback(async (id: number, reassignToTrainerId?: number) => {
    try {
      const query = reassignToTrainerId !== undefined
        ? `id=${id}&reassignToTrainerId=${reassignToTrainerId}`
        : `id=${id}`;
      const res = await fetch(`/api/trainers?${query}`, { method: "DELETE" });
      const json = await res.json();
      if (json.success) {
        setTrainers((prev) => prev.filter((t) => t.id !== id));
        refreshData();
        return { success: true };
      }
      return { success: false, error: json.error || "Failed to delete trainer" };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  }, [refreshData]);

  const value = useMemo(
    () => ({
      ownedPokemon,
      trainers,
      games,
      stats,
      loading,
      isRefreshing,
      ownedMap,
      refreshData,
      saveOwned,
      deleteOwned,
      bulkUpdateOwned,
      createTrainer,
      updateTrainer,
      deleteTrainer,
    }),
    [
      ownedPokemon,
      trainers,
      games,
      stats,
      loading,
      isRefreshing,
      ownedMap,
      refreshData,
      saveOwned,
      deleteOwned,
      bulkUpdateOwned,
      createTrainer,
      updateTrainer,
      deleteTrainer,
    ]
  );

  return <ShinyDexContext.Provider value={value}>{children}</ShinyDexContext.Provider>;
}

export function useShinyDex() {
  const context = useContext(ShinyDexContext);
  if (!context) {
    throw new Error("useShinyDex must be used within a ShinyDexProvider");
  }
  return context;
}
