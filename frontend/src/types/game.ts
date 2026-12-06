export type GuessResult = "HIT" | "BLOW" | "MISS";
export type AnswerStatus = "CONTINUE" | "CORRECT" | "GAME_OVER";

export type Guess = {
  colorCode: string;
  result?: GuessResult;
  hitCount: number;
  blowCount: number;
};

export type SavedGame = {
  gameId: string;
  guesses: Guess[];
  answer?: string;
  remainingAnswers: number;
  isCorrect: boolean;
};

export type CreateGameResponse = { code: string };

export type CreateAnswerRequest = {
  id: string;
  answer_count: number;
  color_code: string;
};

export type CreateAnswerResponse = {
  result: AnswerStatus;
  color_code?: string;
  hit_count?: number;
  blow_count?: number;
  remaining_answers: number;
};
