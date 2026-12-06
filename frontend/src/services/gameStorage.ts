import type { Guess, GuessResult, SavedGame } from "@/types/game";

const SAVED_GAME_KEY = "hit-color-code:saved-game";

type LegacyGuess = {
  colorCode: string;
  result: GuessResult;
  hitPositions: number[];
  blowPositions: number[];
};

type StoredGame = Omit<SavedGame, "guesses"> & {
  guesses: Array<Guess | LegacyGuess>;
};

export function readSavedGame(): SavedGame | null {
  let savedGame: StoredGame;
  try {
    const saved = window.localStorage.getItem(SAVED_GAME_KEY);
    if (!saved) return null;
    savedGame = JSON.parse(saved) as StoredGame;
  } catch {
    return null;
  }

  let migrated = false;
  const game: SavedGame = {
    ...savedGame,
    guesses: savedGame.guesses.map((guess) => {
      if (!("hitPositions" in guess)) return guess;
      migrated = true;
      return {
        colorCode: guess.colorCode,
        result: guess.result,
        hitCount: guess.hitPositions.length,
        blowCount: guess.blowPositions.length,
      };
    }),
  };
  if (migrated) saveGame(game);
  return game;
}

export function saveGame(game: SavedGame): void {
  window.localStorage.setItem(SAVED_GAME_KEY, JSON.stringify(game));
}
