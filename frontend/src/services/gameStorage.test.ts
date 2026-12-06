import { readSavedGame, saveGame } from "./gameStorage";

describe("gameStorage", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("保存データがない場合はnullを返す", () => {
    expect(readSavedGame()).toBeNull();
  });

  it("保存したゲームを復元する", () => {
    const game = {
      gameId: "game-123",
      guesses: [],
      remainingAnswers: 10,
      isCorrect: false,
    };

    saveGame(game);

    expect(readSavedGame()).toEqual(game);
  });

  it("壊れた保存データは無視する", () => {
    window.localStorage.setItem("hit-color-code:saved-game", "{");

    expect(readSavedGame()).toBeNull();
  });
});
