import type { SavedGame } from "@/types/game";

const SAVED_GAME_KEY = "hit-color-code:saved-game";

export function readSavedGame(): SavedGame | null {
  try {
    const saved = window.localStorage.getItem(SAVED_GAME_KEY);
    return saved ? (JSON.parse(saved) as SavedGame) : null;
  } catch {
    return null;
  }
}

export function saveGame(game: SavedGame): void {
  window.localStorage.setItem(SAVED_GAME_KEY, JSON.stringify(game));
}
