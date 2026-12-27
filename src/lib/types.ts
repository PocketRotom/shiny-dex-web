export type PokemonType =
  | "normal"
  | "fire"
  | "water"
  | "grass"
  | "electric"
  | "ice"
  | "fighting"
  | "poison"
  | "ground"
  | "flying"
  | "psychic"
  | "bug"
  | "rock"
  | "ghost"
  | "dragon"
  | "steel"
  | "dark"
  | "fairy"
  | "stellar";

export type ShinyStatus = "good" | "meh" | "not_mine" | "event" | "missing";

export interface Pokemon {
  id: string;
  dexNumber: number;
  name: string;
  slug: string;
  type1: PokemonType | string;
  type2?: PokemonType | string | null;
  generation: number;
  hp?: number;
  attack?: number;
  defense?: number;
  spAttack?: number;
  spDefense?: number;
  speed?: number;
  spriteUrl: string;
  shinySpriteUrl: string;
  isShinyLocked: boolean;
  isForm: boolean;
  formName?: string | null;
  isUnobtainable?: boolean;
}

export interface Game {
  id: number;
  name: string;
  abbreviation: string;
  generation: number;
  console: string;
  color?: string | null;
  isMainGame: boolean;
  sortOrder: number;
}

export const TRAINER_OTHERS_ID = -1;
export const TRAINER_EVENT_ID = 0;

export interface Trainer {
  id: number;
  name: string;
  gameId?: number | null;
  game?: Game | null;
  trainerIdCode?: string | null;
  shinyCount?: number;
}

export interface OwnedPokemon {
  id: string;
  pokemonId: string;
  pokemon?: Pokemon;
  trainerId?: number | null;
  trainer?: Trainer | null;
  customTrainerName?: string | null;
  gameId?: number | null;
  game?: Game | null;
  status: "good" | "meh" | "not_mine" | "event";
  nickname?: string | null;
  dateObtained?: string | Date | null;
  notes?: string | null;
  isEventDistribution: boolean;
  boxNumber?: number | null;
  boxSlot?: number | null;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

export interface DexStats {
  total: number;
  caught: number;
  completionRate: number;
  ownedGood: number;
  ownedMeh: number;
  ownedNotMine: number;
  event: number;
  missing: number;
  shinyLocked: number;
  byGeneration: {
    generation: number;
    name: string;
    total: number;
    caught: number;
    shinyLocked: number;
    completionRate: number;
  }[];
  byGame: {
    gameId: number;
    gameName: string;
    gameAbbr: string;
    color: string;
    count: number;
  }[];
  byTrainer: {
    trainerId: number;
    trainerName: string;
    trainerIdCode?: string;
    gameName?: string;
    gameAbbr?: string;
    count: number;
  }[];
}

export interface DexFilterState {
  search: string;
  generations: number[];
  types: PokemonType[];
  trainer: string; // "all", or trainer name like "Ash", "Blue", "Lillie", etc.
  game: string; // "all", or game abbreviation like "SV", "PLA", "GO", etc.
  status: "all" | "caught" | "missing" | "good" | "meh" | "not_mine" | "event" | "locked";
  viewMode: "grid" | "table";
}
