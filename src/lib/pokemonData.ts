import pokemonList from "@/data/pokemon.json";
import gamesList from "@/data/games.json";
import { Pokemon, Game } from "./types";

export const ALL_POKEMON: Pokemon[] = pokemonList as Pokemon[];
export const ALL_GAMES: Game[] = gamesList as Game[];

export const POKEMON_MAP = new Map<string, Pokemon>(
  ALL_POKEMON.map((p) => [p.id, p])
);

export const POKEMON_BY_NAME = new Map<string, Pokemon>(
  ALL_POKEMON.map((p) => [p.name.toLowerCase(), p])
);

export function getPokemonById(id: string | number): Pokemon | undefined {
  return POKEMON_MAP.get(String(id));
}

export function getPokemonByDexNumber(dexNumber: number): Pokemon | undefined {
  return ALL_POKEMON.find((p) => p.dexNumber === dexNumber && !p.isForm);
}

export function getPokemonByGeneration(generation: number): Pokemon[] {
  return ALL_POKEMON.filter((p) => p.generation === generation);
}

export function getGameByAbbreviation(abbr: string): Game | undefined {
  const norm = abbr.trim().toUpperCase();
  return ALL_GAMES.find((g) => g.abbreviation.toUpperCase() === norm);
}

export function getGameById(id: number): Game | undefined {
  return ALL_GAMES.find((g) => g.id === id);
}
