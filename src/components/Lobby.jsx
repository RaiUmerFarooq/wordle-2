import { useState } from "react";

export default function Lobby({ socket, onJoin, onCreate }) {
  const [room, setRoom] = useState("");
  const [error, setError] = useState("");

  const handleJoin = () => {
    const r = room.trim().toUpperCase();
    if (!r) return setError("Room code required");
    onJoin(r);
  };

  const handleCreate = () => {
    onCreate();
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-black text-white p-4">
      <div className="w-full max-w-sm rounded-2xl bg-[#1a1a1b] p-8 shadow-lg border border-gray-700">
        <h1 className="mb-6 text-center text-3xl font-bold tracking-wide">
          2-Player Wordle
        </h1>

        <div className="mb-4">
          <label
            htmlFor="room"
            className="block mb-2 text-sm font-medium text-gray-300"
          >
            Enter Room Code
          </label>
          <input
            id="room"
            value={room}
            onChange={(e) => {
              setRoom(e.target.value.toUpperCase());
              setError("");
            }}
            onKeyDown={(e) => e.key === "Enter" && handleJoin()}
            placeholder="ABCDE"
            className="w-full rounded-md border border-gray-600 bg-[#121213] px-4 py-2 text-center font-mono text-lg uppercase text-white focus:outline-none focus:ring-2 focus:ring-gray-500"
          />
          {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
        </div>

        <div className="flex flex-col gap-3 mt-6">
          <button
            onClick={handleJoin}
            className="rounded-md bg-green-600 py-2 font-semibold text-white transition hover:bg-green-700"
          >
            Join Game
          </button>
          <button
            onClick={handleCreate}
            className="rounded-md bg-gray-700 py-2 font-semibold text-white transition hover:bg-gray-600"
          >
            Create Game
          </button>
        </div>

        <p className="mt-6 text-center text-xs text-gray-400">
          Made with ❤️ by Rai — Invite a friend and start guessing!
        </p>
      </div>
    </div>
  );
}
