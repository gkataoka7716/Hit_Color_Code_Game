"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { LoaderCircle, Send, RotateCcw } from "lucide-react";
import AppHeader from "@/components/AppHeader";
import { useGameActions } from "@/hooks/useGameActions";
import { readSavedGame, saveGame } from "@/services/gameStorage";
import type { Guess, SavedGame } from "@/types/game";
import GuessHistory from "./GuessHistory";
import GuessInput from "./GuessInput";

export default function PlayScreen({ gameId }: { gameId: string }) {
  const router = useRouter();
  const { submitGuess } = useGameActions();
  const [guesses, setGuesses] = useState<Guess[]>([]);
  const [digits, setDigits] = useState(Array<string>(6).fill(""));
  const [answer, setAnswer] = useState<string>();
  const [remainingAnswers, setRemainingAnswers] = useState(10);
  const [isCorrect, setIsCorrect] = useState(false);
  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");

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

  const isFinished = isCorrect || Boolean(answer) || remainingAnswers === 0;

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

  if (!ready) return <main className="page-shell"><div className="loading-screen"><LoaderCircle className="spin" /></div></main>;

  return (
    <main className="page-shell play-shell">
      <section className="game-panel play-panel">
        <AppHeader showHomeLink />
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
            <button className="primary-button submit-button" type="submit" disabled={loading || isFinished || digits.some((digit) => !digit)}>
              {loading ? <LoaderCircle className="spin" /> : <Send fill="currentColor" />}
              <span>回答する</span>
              <span className="remaining-count">残り {remainingAnswers} 回</span>
            </button>
          </form>
          {error && <p className="error-message" role="alert">{error}</p>}
          {isFinished && (
            <div className={`game-result ${isCorrect ? "result-success" : "result-failure"}`} role="status">
              <strong>{isCorrect ? "正解！" : "ゲーム終了"}</strong>
              <span>答えは {answer ?? ""}</span>
              <button className="play-again-button" onClick={() => router.push("/")}>
                <RotateCcw size={16} /> 新しいゲーム
              </button>
            </div>
          )}
          <GuessHistory guesses={guesses} />
        </div>
      </section>
    </main>
  );
}