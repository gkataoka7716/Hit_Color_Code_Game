export type GuessResult = "HIT" | "BLOW" | "MISS";

export type Guess = {
  colorCode: string;
  result: GuessResult;
  hitPositions: number[];
  blowPositions: number[];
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
  id: string;
  result: GuessResult;
  color_code?: string;
  hit_positions?: number[];
  blow_positions?: number[];
  remaining_answers: number;
};
