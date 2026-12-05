"use client";

import { useRef } from "react";

export function OTPInput({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const refs = useRef<Array<HTMLInputElement | null>>([]);
  const digits = value.padEnd(8, " ").slice(0, 8).split("");

  function setDigit(index: number, digit: string) {
    const clean = digit.replace(/\D/g, "");
    if (!clean) {
      const next = digits.map((item, i) => i === index ? "" : item === " " ? "" : item).join("");
      onChange(next);
      return;
    }
    const incoming = clean.slice(-8).split("");
    if (incoming.length > 1) {
      onChange(incoming.join("").padEnd(8, "").slice(0, 8));
      refs.current[Math.min(incoming.length - 1, 7)]?.focus();
      return;
    }
    const next = [...digits.map((item) => item === " " ? "" : item)];
    next[index] = clean;
    onChange(next.join(""));
    if (index < 7) refs.current[index + 1]?.focus();
  }

  return (
    <div className="mx-auto grid w-full max-w-[420px] grid-cols-8 gap-1 sm:gap-2" role="group" aria-label="Eight digit access code">
      {Array.from({ length: 8 }).map((_, index) => (
        <input
          key={index}
          ref={(element) => { refs.current[index] = element; }}
          value={digits[index] === " " ? "" : digits[index]}
          onChange={(event) => setDigit(index, event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Backspace" && !digits[index]?.trim() && index > 0) {
              refs.current[index - 1]?.focus();
            }
          }}
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={8}
          aria-label={`Digit ${index + 1}`}
          className="soft-input h-12 w-full min-w-0 rounded-xl bg-white px-0 text-center text-xl font-semibold text-[#684a62] sm:h-14"
        />
      ))}
    </div>
  );
}
