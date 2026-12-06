"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Home, LoaderCircle, RotateCcw, Send, X } from "lucide-react";
import AppHeader from "@/components/AppHeader";
import { createGame, submitGuess } from "@/services/gameService";
import { readSavedGame, saveGame } from "@/services/gameStorage";
import type { Guess, SavedGame } from "@/types/game";
import GuessHistory from "./GuessHistory";
import GuessInput from "./GuessInput";

export default function PlayScreen({ gameId }: { gameId: string }) {
  const router = useRouter();
  const [guesses, setGuesses] = useState<Guess[]>([]);
  const [digits, setDigits] = useState(Array<string>(6).fill(""));
  const [answer, setAnswer] = useState<string>();
  const [remainingAnswers, setRemainingAnswers] = useState(10);
  const [isCorrect, setIsCorrect] = useState(false);
  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [startingNewGame, setStartingNewGame] = useState(false);
  const [newGameError, setNewGameError] = useState("");
  const [resultNotice, setResultNotice] = useState<{
    colorCode: string;
    hitCount: number;
    blowCount: number;
  }>();

  useEffect(() => {
    const saved = readSavedGame();
    if (saved?.gameId === gameId) {
      setGuesses(saved.guesses);
      setAnswer(saved.answer);
      setRemainingAnswers(saved.remainingAnswers ?? Math.max(10 - saved.guesses.length, 0));
      setIsCorrect(saved.isCorrect ?? false);
    } else {
      const freshGame: SavedGame = {
        gameId,
        guesses: [],
        remainingAnswers: 10,
        isCorrect: false,
      };
      saveGame(freshGame);
    }
    setReady(true);
  }, [gameId]);

  useEffect(() => {
    if (!resultNotice) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setResultNotice(undefined);
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [resultNotice]);

  const isFinished = isCorrect || Boolean(answer) || remainingAnswers === 0;

  async function handleStartNewGame() {
    if (startingNewGame) return;
    setStartingNewGame(true);
    setNewGameError("");
    try {
      const newGameId = await createGame();
      router.push(`/game/${newGameId}`);
    } catch (reason) {
      setNewGameError(reason instanceof Error ? reason.message : "通信に失敗しました。");
      setStartingNewGame(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const colorCode = `#${digits.join("")}`;
    if (!/^#[\da-f]{6}$/i.test(colorCode) || loading || isFinished) return;

    setLoading(true);
    setError("");
    try {
      const submission = await submitGuess(gameId, guesses.length + 1, colorCode.toUpperCase());
      const nextGuesses = [...guesses, submission.guess];
      setGuesses(nextGuesses);
      setResultNotice({
        colorCode: submission.guess.colorCode,
        hitCount: submission.guess.hitPositions.length,
        blowCount: submission.guess.blowPositions.length,
      });
      setDigits(Array<string>(6).fill(""));
      setRemainingAnswers(submission.remainingAnswers);
      setIsCorrect(submission.isCorrect);
      if (submission.answer) setAnswer(submission.answer);
      saveGame({
        gameId,
        guesses: nextGuesses,
        answer: submission.answer,
        remainingAnswers: submission.remainingAnswers,
        isCorrect: submission.isCorrect,
      } satisfies SavedGame);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "通信に失敗しました。");
    } finally {
      setLoading(false);
    }
  }

  if (!ready)
    return (
      <main className="page-shell">
        <div className="loading-screen">
          <LoaderCircle className="spin" />
        </div>
      </main>
    );

  return (
    <main className="page-shell play-shell">
      <section className="game-panel play-panel">
        <AppHeader showHomeLink />
        {isFinished ? (
          <div className="result-modal-backdrop">
            <section
              className="result-modal game-over-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="result-modal-title"
            >
              <p className="result-modal-eyebrow">{isCorrect ? "GAME CLEAR" : "GAME OVER"}</p>
              <h2 id="result-modal-title">{isCorrect ? "正解！" : "ゲーム終了"}</h2>
              <p className="game-over-description">
                {isCorrect ? "正解の色はこちらです。" : "今回の正解はこちらです。"}
              </p>
              {answer ? (
                <div className="game-answer-preview">
                  <span
                    className="game-answer-swatch"
                    style={{ backgroundColor: answer }}
                    role="img"
                    aria-label={`正解の色 ${answer}`}
                  />
                  <span className="game-answer-code">{answer}</span>
                </div>
              ) : (
                <p className="error-message" role="alert">
                  正解のカラーコードを取得できませんでした。
                </p>
              )}
              {newGameError && (
                <p className="error-message" role="alert">
                  {newGameError}
                </p>
              )}
              <div className="game-over-actions">
                <button
                  className="result-modal-continue"
                  type="button"
                  onClick={handleStartNewGame}
                  disabled={startingNewGame}
                  autoFocus
                >
                  {startingNewGame ? <LoaderCircle className="spin" /> : <RotateCcw size={19} />}
                  {startingNewGame ? "準備中..." : "新しいゲーム"}
                </button>
                <button
                  className="result-modal-home"
                  type="button"
                  onClick={() => router.push("/home")}
                  disabled={startingNewGame}
                >
                  <Home size={19} />
                  ホームに戻る
                </button>
              </div>
            </section>
          </div>
        ) : (
          resultNotice && (
            <div className="result-modal-backdrop">
              <section
                className="result-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="result-modal-title"
              >
                <button
                  className="result-modal-close"
                  type="button"
                  onClick={() => setResultNotice(undefined)}
                  aria-label="結果を閉じる"
                  autoFocus
                >
                  <X size={22} />
                </button>
                <p className="result-modal-eyebrow">回答結果</p>
                <h2 id="result-modal-title">あなたが送った回答</h2>
                <p className="result-modal-answer">
                  <span
                    className="result-modal-swatch"
                    style={{ backgroundColor: resultNotice.colorCode }}
                    aria-hidden="true"
                  />
                  <span>{resultNotice.colorCode}</span>
                  <span>の結果は...</span>
                </p>
                <div className="result-modal-counts">
                  <div className="result-count result-count-hit">
                    <span>HIT</span>
                    <strong>{resultNotice.hitCount}</strong>
                  </div>
                  <div className="result-count result-count-blow">
                    <span>BLOW</span>
                    <strong>{resultNotice.blowCount}</strong>
                  </div>
                </div>
                <button
                  className="result-modal-continue"
                  type="button"
                  onClick={() => setResultNotice(undefined)}
                >
                  続ける
                </button>
              </section>
            </div>
          )
        )}
        <div className="play-content">
          <div className="target-color" role="img" aria-label="当てる色">
            <Image
              src={`/backend/games/${gameId}/color-image`}
              alt=""
              fill
              priority
              sizes="(max-width: 560px) 100vw, 568px"
              unoptimized
            />
          </div>
          <form className="answer-form" onSubmit={handleSubmit}>
            <GuessInput digits={digits} onChange={setDigits} disabled={loading || isFinished} />
            <button
              className="primary-button submit-button"
              type="submit"
              disabled={loading || isFinished || digits.some((digit) => !digit)}
            >
              {loading ? <LoaderCircle className="spin" /> : <Send fill="currentColor" />}
              <span>回答する</span>
              <span className="remaining-count">【残り {remainingAnswers} 回】</span>
            </button>
          </form>
          {error && (
            <p className="error-message" role="alert">
              {error}
            </p>
          )}
          <GuessHistory guesses={guesses} />
        </div>
      </section>
    </main>
  );
}
