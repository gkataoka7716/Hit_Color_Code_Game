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

  it("旧形式の位置データを件数に変換して保存し直す", () => {
    window.localStorage.setItem(
      "hit-color-code:saved-game",
      JSON.stringify({
        gameId: "game-123",
        guesses: [
          {
            colorCode: "#A3B2C1",
            result: "BLOW",
            hitPositions: [0, 2, 3, 4],
            blowPositions: [1, 5],
          },
        ],
        remainingAnswers: 9,
        isCorrect: false,
      }),
    );

    expect(readSavedGame()).toEqual({
      gameId: "game-123",
      guesses: [
        {
          colorCode: "#A3B2C1",
          result: "BLOW",
          hitCount: 4,
          blowCount: 2,
        },
      ],
      remainingAnswers: 9,
      isCorrect: false,
    });
    expect(window.localStorage.getItem("hit-color-code:saved-game")).not.toContain(
      "hitPositions",
    );
    expect(window.localStorage.getItem("hit-color-code:saved-game")).not.toContain(
      "blowPositions",
    );
  });
});
