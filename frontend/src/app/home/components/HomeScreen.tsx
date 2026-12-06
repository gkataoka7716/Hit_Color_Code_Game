"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, LoaderCircle, Palette, Play } from "lucide-react";
import AppHeader from "@/components/AppHeader";
import { createGame } from "@/services/gameService";
import { readSavedGame } from "@/services/gameStorage";
import type { SavedGame } from "@/types/game";

export default function HomeScreen() {
  const router = useRouter();
  const [savedGame, setSavedGame] = useState<SavedGame | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => setSavedGame(readSavedGame()), []);

  async function startGame() {
    setLoading(true);
    setError("");
    try {
      const gameId = await createGame();
      router.push(`/game/${gameId}`);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "通信に失敗しました。");
      setLoading(false);
    }
  }

  const canResume =
    savedGame &&
    (savedGame.remainingAnswers ?? 10 - savedGame.guesses.length) > 0 &&
    !(savedGame.isCorrect ?? false);

  return (
    <main className="page-shell home-shell">
      <section className="game-panel home-panel">
        <AppHeader />
        <div className="home-content">
          <div className="palette-art" aria-hidden="true">
            <span className="paint-dot paint-dot-yellow" />
            <span className="paint-dot paint-dot-green" />
            <span className="paint-dot paint-dot-red" />
            <span className="paint-dot paint-dot-blue" />
            <Palette className="palette-icon" strokeWidth={1.7} />
          </div>
          <h1>Color Guess</h1>
          <p className="home-description">
            表示された色のカラーコードを
            <br />
            当ててみよう！
          </p>
          <button className="primary-button start-button" onClick={startGame} disabled={loading}>
            {loading ? <LoaderCircle className="spin" /> : <Play fill="currentColor" />}
            <span>{loading ? "準備中..." : "ゲームスタート"}</span>
          </button>
          {canResume && (
            <button
              className="resume-button"
              onClick={() => router.push(`/game/${savedGame.gameId}`)}
            >
              続きから遊ぶ <ArrowRight size={17} />
            </button>
          )}
          {error && (
            <p className="error-message" role="alert">
              {error}
            </p>
          )}
        </div>
        <div className="corner-shape corner-blue" />
        <div className="corner-shape corner-yellow" />
        <div className="corner-shape corner-pink" />
      </section>
    </main>
  );
}
