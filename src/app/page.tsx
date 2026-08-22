"use client";

import { useState, useMemo } from "react";
import { Pokemon, OwnedPokemon } from "@/lib/types";
import { ALL_POKEMON } from "@/lib/pokemonData";
import { PcBox } from "@/components/boxes/PcBox";
import { BoxSelector } from "@/components/boxes/BoxSelector";
import { BoxesOverviewModal } from "@/components/boxes/BoxesOverviewModal";
import { PokemonModal } from "@/components/modals/PokemonModal";
import { useShinyDex } from "@/context/ShinyDexContext";
import { Loader2 } from "lucide-react";

export default function Home() {
  const [currentBox, setCurrentBox] = useState(1);
  const { trainers, games, loading, ownedMap, saveOwned, deleteOwned } = useShinyDex();

  const [showOverviewModal, setShowOverviewModal] = useState(false);
  const [selectedPokemon, setSelectedPokemon] = useState<Pokemon | null>(null);
  const [selectedOwned, setSelectedOwned] = useState<OwnedPokemon | undefined>(undefined);
  const [showPokemonModal, setShowPokemonModal] = useState(false);

  const pokemonPerBox = 30;
  const totalBoxes = Math.ceil(ALL_POKEMON.length / pokemonPerBox); // 35 boxes

  // Box titles & counts
  const { boxTitles, boxCounts } = useMemo(() => {
    const titles: string[] = [];
    const counts: { caught: number; total: number }[] = [];

    for (let b = 1; b <= totalBoxes; b++) {
      const startIdx = (b - 1) * pokemonPerBox;
      const endIdx = Math.min(b * pokemonPerBox, ALL_POKEMON.length);
      const boxPokemon = ALL_POKEMON.slice(startIdx, endIdx);

      const startNum = String(startIdx + 1).padStart(3, "0");
      const endNum = String(endIdx).padStart(3, "0");
      titles.push(`${startNum}-${endNum}`);

      const caught = boxPokemon.filter((p) => ownedMap.has(p.id)).length;
      counts.push({ caught, total: boxPokemon.length });
    }

    return { boxTitles: titles, boxCounts: counts };
  }, [ownedMap, totalBoxes]);

  // Pokemon in current box
  const currentBoxPokemon = useMemo(() => {
    const startIdx = (currentBox - 1) * pokemonPerBox;
    const endIdx = Math.min(currentBox * pokemonPerBox, ALL_POKEMON.length);
    return ALL_POKEMON.slice(startIdx, endIdx);
  }, [currentBox]);

  const handleSlotClick = (pokemon: Pokemon, owned?: OwnedPokemon) => {
    setSelectedPokemon(pokemon);
    setSelectedOwned(owned);
    setShowPokemonModal(true);
  };

  const handleSaveOwned = async (data: Partial<OwnedPokemon>) => {
    await saveOwned(data);
  };

  const handleDeleteOwned = async (id: string, pokemonId: string) => {
    await deleteOwned(pokemonId, id);
  };

  return (
    <div className="space-y-4">
      {/* Box Selector & Switcher */}
      <BoxSelector
        currentBox={currentBox}
        totalBoxes={totalBoxes}
        boxTitles={boxTitles}
        boxCounts={boxCounts}
        onSelectBox={(box) => setCurrentBox(box)}
        onOpenOverview={() => setShowOverviewModal(true)}
      />

      {/* PC Box Grid */}
      {loading ? (
        <div className="flex flex-col items-center justify-center min-h-[400px] bg-white/50 dark:bg-slate-900/50 rounded-3xl border border-slate-200 dark:border-slate-800">
          <Loader2 className="w-8 h-8 text-amber-500 animate-spin mb-2" />
          <span className="text-sm font-semibold text-slate-500">Loading PC Box...</span>
        </div>
      ) : (
        <PcBox
          pokemonList={currentBoxPokemon}
          ownedMap={ownedMap}
          onSlotClick={handleSlotClick}
          onPrevBox={() => setCurrentBox((prev) => (prev === 1 ? totalBoxes : prev - 1))}
          onNextBox={() => setCurrentBox((prev) => (prev === totalBoxes ? 1 : prev + 1))}
        />
      )}

      {/* Boxes Overview Grid Modal */}
      <BoxesOverviewModal
        isOpen={showOverviewModal}
        onClose={() => setShowOverviewModal(false)}
        currentBox={currentBox}
        totalBoxes={totalBoxes}
        boxTitles={boxTitles}
        boxCounts={boxCounts}
        onSelectBox={(box) => setCurrentBox(box)}
      />

      {/* Shiny Pokémon Details / Edit Modal */}
      <PokemonModal
        isOpen={showPokemonModal}
        onClose={() => {
          setShowPokemonModal(false);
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
    </div>
  );
}
