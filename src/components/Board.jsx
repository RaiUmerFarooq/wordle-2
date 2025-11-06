import { useEffect, useState } from "react";
import clsx from "clsx";

export default function Board({ guesses, feedbacks, current }) {
  const rows = [
    ...guesses.map((g, i) => ({ word: g, fb: feedbacks[i], revealed: true })),
    { word: current.padEnd(5, " "), fb: Array(5).fill("empty"), revealed: false },
    ...Array.from({ length: 5 - guesses.length }, () => ({
      word: "     ",
      fb: Array(5).fill("empty"),
      revealed: false,
    })),
  ].slice(0, 6);

  return (
    <div className="my-6 grid grid-rows-6 gap-1.5">
      {rows.map((row, i) => (
        <div key={i} className="grid grid-cols-5 gap-1.5">
          {row.word.split("").map((letter, j) => {
            const state = row.fb[j];
            const revealed = row.revealed;

            // --- Animation delay for each tile ---
            const delay = `${j * 0.25}s`;

            let base =
              "flex h-14 w-14 items-center justify-center rounded-md border-2 text-2xl font-bold uppercase transition-all duration-300 [transform-style:preserve-3d]";

            // --- Determine color after flip ---
            let colorClass = "";
            if (revealed && state !== "empty") {
              colorClass =
                state === "correct"
                  ? "border-wordle-green bg-wordle-green text-white"
                  : state === "present"
                  ? "border-wordle-yellow bg-wordle-yellow text-white"
                  : "border-wordle-gray bg-wordle-gray text-white";
            } else if (letter.trim()) {
              colorClass = "border-gray-400 bg-white text-gray-800";
            } else {
              colorClass = "border-gray-300 bg-[#121213]";
            }

            return (
              <div
                key={j}
                className={clsx(
                  base,
                  colorClass,
                  revealed && state !== "empty" ? "animate-flip" : ""
                )}
                style={{
                  animationDelay: revealed && state !== "empty" ? delay : "0s",
                }}
              >
                {letter}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
