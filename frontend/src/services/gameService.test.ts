import { createGame, submitGuess } from "./gameService";

const HIT_RESPONSE = {
  result: "CORRECT",
  color_code: "#A1B2C3",
  hit_count: 6,
  blow_count: 0,
  remaining_answers: 9,
};

const BLOW_RESPONSE = {
  result: "CONTINUE",
  hit_count: 4,
  blow_count: 2,
  remaining_answers: 9,
};

const GAME_OVER_RESPONSE = {
  result: "GAME_OVER",
  color_code: "#A1B2C3",
  hit_count: 0,
  blow_count: 0,
  remaining_answers: 0,
};

describe("gameService", () => {
  const fetchMock = jest.fn();

  beforeAll(() => {
    Object.defineProperty(globalThis, "fetch", {
      configurable: true,
      writable: true,
      value: fetchMock,
    });
  });

  afterEach(() => {
    fetchMock.mockReset();
    jest.restoreAllMocks();
  });

  it("ゲーム作成APIからゲームIDを取得する", async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => ({ code: "game-123" }),
    } as Response);

    await expect(createGame()).resolves.toBe("game-123");
  });

  it.each([
    [HIT_RESPONSE, "#A1B2C3", 9, true],
    [BLOW_RESPONSE, "#A3B2C1", 9, false],
  ])("回答APIの結果を画面用データに変換する", async (body, colorCode, remaining, isCorrect) => {
    fetchMock.mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => body,
    } as Response);

    const submission = await submitGuess("game-123", 1, colorCode);

    expect(submission.remainingAnswers).toBe(remaining);
    expect(submission.isCorrect).toBe(isCorrect);
    expect(submission.guess.hitCount).toBe(body.hit_count);
    expect(submission.guess.blowCount).toBe(body.blow_count);
  });

  it("ゲーム終了と不正解を画面用データに変換する", async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => GAME_OVER_RESPONSE,
    } as Response);

    const submission = await submitGuess("game-123", 10, "#FFFFFF");

    expect(submission.isCorrect).toBe(false);
    expect(submission.remainingAnswers).toBe(0);
    expect(submission.answer).toBe("#A1B2C3");
    expect(submission.guess).toEqual({
      colorCode: "#FFFFFF",
      hitCount: 0,
      blowCount: 0,
    });
  });

  it("エラー詳細があればAPIエラーのメッセージにする", async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 409,
      json: async () => ({ detail: "回答回数が一致しません" }),
    } as Response);

    await expect(submitGuess("game-123", 2, "#A1B2C3")).rejects.toThrow("回答回数が一致しません");
  });

  it.each([[false, "ゲームを開始できませんでした。"]])(
    "エラー詳細がない場合は共通メッセージを使う",
    async (hasDetail, message) => {
      fetchMock.mockResolvedValue({
        ok: false,
        status: 500,
        json: async () => (hasDetail ? { detail: "詳細" } : {}),
      } as Response);

      await expect(createGame()).rejects.toThrow(message);
    },
  );
});
