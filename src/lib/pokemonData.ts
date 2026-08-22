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

// Common aliases mapping shorthand abbreviations to official game abbreviations
const GAME_ALIASES: Record<string, string> = {
  // Gen 1 VC
  "RED": "Red (VC)",
  "BLUE": "Blue (VC)",
  "GREEN": "Green (VC)",
  "YELLOW": "Yellow (VC)",
  "R-VC": "Red (VC)",
  "B-VC": "Blue (VC)",
  "G-VC": "Green (VC)",
  "Y-VC": "Yellow (VC)",
  // Gen 2 VC
  "GOLD": "Gold (VC)",
  "SILVER": "Silver (VC)",
  "CRYSTAL": "Crystal (VC)",
  "GSC": "Gold (VC)",
  // Gen 3
  "R": "Ruby",
  "S": "Sapphire",
  "E": "Emerald",
  "FR": "FireRed",
  "LG": "LeafGreen",
  "FRLG": "FireRed",
  "FR-VC": "FireRed (VC)",
  "LG-VC": "LeafGreen (VC)",
  // Gen 4
  "D": "Diamond",
  "P": "Pearl",
  "PT": "Platinum",
  "DP": "Diamond",
  "DPPT": "Diamond",
  "HG": "HeartGold",
  "SS": "SoulSilver",
  "HGSS": "HeartGold",
  // Gen 5
  "B": "Black",
  "W": "White",
  "BW": "Black",
  "B2": "Black 2",
  "W2": "White 2",
  "B2W2": "Black 2",
  // Gen 6
  "ORAS": "Omega Ruby",
  "OR": "Omega Ruby",
  "AS": "Alpha Sapphire",
  "XY/ORAS": "Omega Ruby",
  "XY": "X",
  // Gen 7
  "SM": "Sun",
  "USUM": "Ultra Sun",
  "US": "Ultra Sun",
  "UM": "Ultra Moon",
  "LGO": "Let's Go, Pikachu!",
  "LGPE": "Let's Go, Pikachu!",
  "LGP": "Let's Go, Pikachu!",
  "LGE": "Let's Go, Eevee!",
  // Gen 8
  "SWSH": "Sword",
  "SW": "Sword",
  "SH": "Shield",
  "BDSP": "Brilliant Diamond",
  "BD": "Brilliant Diamond",
  "SP": "Shining Pearl",
  "PLA": "Legends: Arceus",
  // Gen 9
  "SV": "Scarlet",
  "SC": "Scarlet",
  "VI": "Violet",
  "LZA": "Legends: Z-A",
  "PLZA": "Legends: Z-A",
};

export function getGameByAbbreviation(abbr: string): Game | undefined {
  if (!abbr) return undefined;
  const norm = abbr.trim().toUpperCase();

  // 1. Direct exact abbreviation match
  const direct = ALL_GAMES.find((g) => g.abbreviation.toUpperCase() === norm);
  if (direct) return direct;

  // 2. Direct exact name match
  const byName = ALL_GAMES.find((g) => g.name.toUpperCase() === norm);
  if (byName) return byName;

  // 3. Alias match
  const targetAbbr = GAME_ALIASES[norm];
  if (targetAbbr) {
    return ALL_GAMES.find((g) => g.abbreviation.toUpperCase() === targetAbbr.toUpperCase());
  }

  // 4. Substring search fallback
  return ALL_GAMES.find(
    (g) =>
      g.name.toUpperCase().includes(norm) ||
      g.abbreviation.toUpperCase().includes(norm)
  );
}

export function getGameById(id: number): Game | undefined {
  return ALL_GAMES.find((g) => g.id === id);
}
