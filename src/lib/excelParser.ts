import * as XLSX from "xlsx";
import { ALL_POKEMON, POKEMON_BY_NAME } from "./pokemonData";

export interface ParsedShiny {
  pokemonId: string;
  pokemonName: string;
  trainerName: string;
  trainerIdCode?: string;
  gameAbbr: string;
  status: "good" | "meh" | "not_mine" | "event";
  isEvent: boolean;
  boxNumber: number;
  boxSlot: number;
}

export interface ParsedTrainer {
  name: string;
  trainerIdCode: string;
  game: string;
}

export interface ExcelParseResult {
  shinies: ParsedShiny[];
  trainers: ParsedTrainer[];
  totalCaught: number;
}

export function findMatchingTrainer(
  otName: string,
  gameAbbr: string,
  trainers: ParsedTrainer[]
): ParsedTrainer | undefined {
  const otNorm = otName.trim().toLowerCase();
  const gNorm = gameAbbr.trim().toLowerCase();

  // 1. Exact match on OT and Game
  const exact = trainers.find(
    (t) => t.name.trim().toLowerCase() === otNorm && t.game.trim().toLowerCase() === gNorm
  );
  if (exact) return exact;

  // 2. Match XY / ORAS combinations
  if (gNorm.includes("xy") || gNorm.includes("oras")) {
    const xyOrasMatch = trainers.find(
      (t) =>
        t.name.trim().toLowerCase() === otNorm &&
        ["oras", "xy", "xy/oras"].includes(t.game.trim().toLowerCase())
    );
    if (xyOrasMatch) return xyOrasMatch;
  }

  // 3. Match Let's Go
  if (gNorm.includes("lgo") || gNorm.includes("let")) {
    const lgoMatch = trainers.find(
      (t) =>
        t.name.trim().toLowerCase() === otNorm &&
        ["lgo", "lgpe"].includes(t.game.trim().toLowerCase())
    );
    if (lgoMatch) return lgoMatch;
  }

  // 4. Fallback on OT name only
  return trainers.find((t) => t.name.trim().toLowerCase() === otNorm);
}

export function parseShiniesExcel(bufferOrPath: string | Buffer): ExcelParseResult {
  const workbook = typeof bufferOrPath === "string" 
    ? XLSX.readFile(bufferOrPath) 
    : XLSX.read(bufferOrPath, { type: "buffer" });
  
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  if (!sheet) {
    throw new Error("No sheet found in Excel file");
  }

  // Extract trainers table from rows 11 to 25, columns R (name), S (TID), T (game)
  const trainers: ParsedTrainer[] = [];
  for (let r = 11; r <= 35; r++) {
    const otCell = sheet[`R${r}`];
    const tidCell = sheet[`S${r}`];
    const gameCell = sheet[`T${r}`];

    if (otCell && otCell.v) {
      const name = String(otCell.v).trim();
      let tid = tidCell ? String(tidCell.v).trim() : "";
      if (typeof tidCell?.v === "number") {
        tid = String(Math.floor(tidCell.v));
      }
      const game = gameCell ? String(gameCell.v).trim() : "";
      trainers.push({ name, trainerIdCode: tid, game });
    }
  }

  const knownUserTrainers = new Set(trainers.map((t) => t.name.toLowerCase()));

  // Extract shinies across the 35 PC boxes (1025 Pokémon slots)
  // Rows step by 13: 4, 17, 30, 43, 56, ...
  const shinies: ParsedShiny[] = [];
  const colPairs: [string, string][] = [
    ["D", "E"],
    ["F", "G"],
    ["H", "I"],
    ["J", "K"],
    ["L", "M"],
    ["N", "O"],
  ];

  let boxNumber = 1;
  let boxSlot = 1;

  for (let boxStart = 4; boxStart <= 455; boxStart += 13) {
    for (let rowOffset = 0; rowOffset < 10; rowOffset += 2) {
      const nameRow = boxStart + rowOffset;
      const dataRow = nameRow + 1;

      for (const [nameCol, gameCol] of colPairs) {
        const pkmnCell = sheet[`${nameCol}${nameRow}`];
        const otCell = sheet[`${nameCol}${dataRow}`];
        const gameCell = sheet[`${gameCol}${dataRow}`];

        const pkmnName = pkmnCell?.v ? String(pkmnCell.v).trim() : "";
        const otName = otCell?.v ? String(otCell.v).trim() : "";
        const gameName = gameCell?.v ? String(gameCell.v).trim() : "";

        if (pkmnName && pkmnName !== "Nome") {
          if (otName || gameName) {
            // Determine status
            let status: "good" | "meh" | "not_mine" | "event" = "good";
            let isEvent = false;

            const lowerOt = otName.toLowerCase();
            if (
              lowerOt.includes("(event)") ||
              lowerOt === "event" ||
              lowerOt.includes("event")
            ) {
              status = "event";
              isEvent = true;
            } else if (
              ["quem", "others", "unknown", "jp name", "jp event"].includes(lowerOt) ||
              lowerOt.includes("?")
            ) {
              status = "not_mine";
            } else if (knownUserTrainers.has(lowerOt)) {
              status = "good";
            } else {
              status = "not_mine";
            }

            // Look up Pokémon ID
            let match = POKEMON_BY_NAME.get(pkmnName.toLowerCase());
            if (!match) {
              if (pkmnName.toLowerCase().startsWith("nidoran f")) {
                match = ALL_POKEMON[28]; // Nidoran F
              } else if (pkmnName.toLowerCase().startsWith("nidoran m")) {
                match = ALL_POKEMON[31]; // Nidoran M
              } else if (pkmnName.toLowerCase().includes("flab")) {
                match = ALL_POKEMON[668]; // Flabebe
              }
            }

            const pokemonId = match ? match.id : String(shinies.length + 1);

            // Look up trainer ID code matching both OT and Game
            const matchedTrainer = findMatchingTrainer(otName, gameName, trainers);
            const trainerIdCode = matchedTrainer?.trainerIdCode || undefined;

            shinies.push({
              pokemonId,
              pokemonName: pkmnName,
              trainerName: otName,
              trainerIdCode,
              gameAbbr: gameName,
              status,
              isEvent,
              boxNumber,
              boxSlot,
            });
          }

          boxSlot++;
          if (boxSlot > 30) {
            boxSlot = 1;
            boxNumber++;
          }
        }
      }
    }
  }

  return {
    shinies,
    trainers,
    totalCaught: shinies.length,
  };
}
