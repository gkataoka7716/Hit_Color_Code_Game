import { History } from "lucide-react";
import type { Guess } from "@/types/game";

export default function GuessHistory({ guesses }: { guesses: Guess[] }) {
  return (
    <section className="history-section" aria-labelledby="history-title">
      <h2 id="history-title">
        <History size={21} />
        これまでの履歴
      </h2>
      {guesses.length === 0 ? (
        <p className="empty-history">回答すると、ここに履歴が表示されます。</p>
      ) : (
        <ol className="history-list">
          {guesses
            .map((guess, index) => ({ guess, index }))
            .reverse()
            .map(({ guess, index }) => (
              <li className="history-row" key={`${guess.colorCode}-${index}`}>
                <span
                  className="color-swatch"
                  style={{ backgroundColor: guess.colorCode }}
                  aria-label={guess.colorCode}
                />
                <span className="history-code">{guess.colorCode}</span>
                <span
                  className="result-pill"
                  aria-label={`Hit ${guess.hitPositions.length}, Blow ${guess.blowPositions.length}`}
                >
                  HIT {guess.hitPositions.length} / BLOW {guess.blowPositions.length}
                </span>
                <span className="guess-number">{index + 1}回目</span>
              </li>
            ))}
        </ol>
      )}
    </section>
  );
}
