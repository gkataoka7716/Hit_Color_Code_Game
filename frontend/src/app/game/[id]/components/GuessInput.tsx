"use client";

import { useRef, type KeyboardEvent, type ClipboardEvent } from "react";

export default function GuessInput({
  digits,
  onChange,
  disabled,
}: {
  digits: string[];
  onChange: (digits: string[]) => void;
  disabled: boolean;
}) {
  const refs = useRef<Array<HTMLInputElement | null>>([]);

  function updateDigit(index: number, value: string) {
    const character = value
      .replace(/[^\da-f]/gi, "")
      .slice(-1)
      .toUpperCase();
    const next = [...digits];
    next[index] = character;
    onChange(next);
    if (character && index < 5) refs.current[index + 1]?.focus();
  }

  function handleKeyDown(index: number, event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Backspace" && !digits[index] && index > 0) {
      refs.current[index - 1]?.focus();
    } else if (event.key === "ArrowLeft" && index > 0) {
      refs.current[index - 1]?.focus();
    } else if (event.key === "ArrowRight" && index < 5) {
      refs.current[index + 1]?.focus();
    }
  }

  function handlePaste(event: ClipboardEvent<HTMLDivElement>) {
    const pasted = event.clipboardData
      .getData("text")
      .replace(/^#/, "")
      .replace(/[^\da-f]/gi, "")
      .slice(0, 6)
      .toUpperCase();
    if (!pasted) return;
    event.preventDefault();
    onChange(Array.from({ length: 6 }, (_, index) => pasted[index] ?? ""));
    refs.current[Math.min(pasted.length, 5)]?.focus();
  }

  return (
    <div className="hex-input" onPaste={handlePaste} aria-label="カラーコード6桁">
      <span className="hex-prefix">#</span>
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(element) => {
            refs.current[index] = element;
          }}
          aria-label={`${index + 1}桁目`}
          autoComplete="off"
          className="hex-digit"
          disabled={disabled}
          maxLength={1}
          onChange={(event) => updateDigit(index, event.target.value)}
          onKeyDown={(event) => handleKeyDown(index, event)}
          spellCheck={false}
          value={digit}
        />
      ))}
    </div>
  );
}
