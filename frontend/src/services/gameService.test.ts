import { createGame, submitGuess } from "./gameService";

const HIT_RESPONSE = {
  id: "game-123",
  result: "HIT",
  color_code: "#A1B2C3",
  remaining_answers: 9,
};

const BLOW_RESPONSE = {
  id: "game-123",
  result: "BLOW",
  hit_positions: [0, 2, 3, 4],
  blow_positions: [1, 5],
  remaining_answers: 9,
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
  });

  it("エラー詳細があればAPIエラーのメッセージにする", async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 409,
      json: async () => ({ detail: "回答回数が一致しません" }),
    } as Response);

    await expect(submitGuess("game-123", 2, "#A1B2C3")).rejects.toThrow(
      "回答回数が一致しません",
    );
  });

  it.each([
    [false, "ゲームを開始できませんでした。"],
  ])("エラー詳細がない場合は共通メッセージを使う", async (hasDetail, message) => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 500,
      json: async () => (hasDetail ? { detail: "詳細" } : {}),
    } as Response);

    await expect(createGame()).rejects.toThrow(message);
  });
});
