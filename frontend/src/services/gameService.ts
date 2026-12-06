import type {
  CreateAnswerRequest,
  CreateAnswerResponse,
  CreateGameResponse,
  Guess,
} from "@/types/game";

type Submission = {
  guess?: Guess;
  answer?: string;
  remainingAnswers: number;
  isCorrect: boolean;
};

async function readErrorDetail(response: Response, fallbackMessage: string): Promise<string> {
  try {
    const body: unknown = await response.json();
    if (
      typeof body === "object" &&
      body !== null &&
      "detail" in body &&
      typeof body.detail === "string"
    ) {
      return body.detail;
    }
  } catch {
    // レスポンス本文がない場合は画面側で共通メッセージを表示する。
  }
  return fallbackMessage;
}

export async function createGame(): Promise<string> {
  const response = await fetch("/backend/create/colorCode", { method: "POST" });
  if (!response.ok) {
    throw new Error(await readErrorDetail(response, "ゲームを開始できませんでした。"));
  }

  const data: CreateGameResponse = await response.json();
  return data.code;
}

export async function submitGuess(
  gameId: string,
  answerCount: number,
  colorCode: string,
): Promise<Submission> {
  const request: CreateAnswerRequest = {
    id: gameId,
    answer_count: answerCount,
    color_code: colorCode,
  };
  const response = await fetch("/backend/games/answers", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
  });
  if (!response.ok) {
    throw new Error(
      await readErrorDetail(response, "回答を送信できませんでした。もう一度お試しください。"),
    );
  }

  const data: CreateAnswerResponse = await response.json();
  if (data.result === "GAME_OVER") {
    return {
      answer: data.color_code,
      remainingAnswers: data.remaining_answers,
      isCorrect: false,
    };
  }

  return {
    guess: {
      colorCode,
      hitCount: data.hit_count ?? 0,
      blowCount: data.blow_count ?? 0,
    },
    answer: data.color_code,
    remainingAnswers: data.remaining_answers,
    isCorrect: data.result === "CORRECT",
  };
}
