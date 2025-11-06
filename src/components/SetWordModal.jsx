import { useState } from "react";
import wordList from "../data/words.json";

const VALID_WORDS = new Set(wordList.words.map((w) => w.toUpperCase()));

export default function SetWordModal({ room, socket, onClose }) {
  const [word, setWord] = useState("");
  const [error, setError] = useState("");

  const submit = () => {
    const w = word.toUpperCase().trim();
    if (!/^[A-Z]{5}$/.test(w)) return setError("Exactly 5 letters");
    if (!VALID_WORDS.has(w)) return setError("Not a valid English word");
    socket.emit("set-word", { room, word: w });
    onClose();
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-70 p-4">
      <div className="w-full max-w-sm rounded-lg bg-[#1a1a1b] p-6 shadow-2xl border border-gray-700">
        <h2 className="mb-4 text-2xl font-bold text-white">Set Secret Word</h2>

        <input
          autoFocus
          value={word}
          onChange={(e) => {
            setWord(e.target.value.toUpperCase().slice(0, 5));
            setError("");
          }}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          className="w-full rounded-md border border-gray-600 bg-[#121213] px-4 py-2 text-center font-mono text-2xl uppercase text-white focus:outline-none focus:ring-2 focus:ring-gray-400"
          placeholder="_____"
        />

        {error && <p className="mt-2 text-sm text-red-400">{error}</p>}

        <div className="mt-6 flex gap-3">
          <button
            onClick={submit}
            className="flex-1 rounded-md bg-green-600 py-2 font-semibold text-white transition hover:bg-green-700"
          >
            Lock Word
          </button>
          <button
            onClick={onClose}
            className="flex-1 rounded-md bg-gray-700 py-2 font-semibold text-white transition hover:bg-gray-600"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
