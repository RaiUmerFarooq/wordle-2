import { useEffect, useState, useCallback, useRef } from "react";
import { io, Socket } from "socket.io-client";

import Board from "./components/Board";
import KeyboardMobile from "./components/KeyboardMobile";
import KeyboardDesktop from "./components/KeyboardDesktop";
import Lobby from "./components/Lobby";
import SetWordModal from "./components/SetWordModal";
import wordList from "./data/words.json";

const VALID_WORDS = new Set(wordList.words.map((w) => w.toUpperCase()));
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

const socket: Socket = io("/", {
  autoConnect: false,
  transports: ["websocket"],
  reconnection: true,
  reconnectionAttempts: Infinity,
  reconnectionDelay: 1000,
  reconnectionDelayMax: 5000,
  timeout: 20000,
  pingInterval: 25000,
  pingTimeout: 120000,
  extraHeaders: { "ngrok-skip-browser-warning": "true" },
});

export default function App() {
  const [isConnecting, setIsConnecting] = useState(true);
  const [connectError, setConnectError] = useState(false);
  const [room, setRoom] = useState<string | null>(null);
  const [role, setRole] = useState<"setter" | "guesser" | null>(null);
  const [started, setStarted] = useState(false);
  const [guesses, setGuesses] = useState<string[]>([]);
  const [feedbacks, setFeedbacks] = useState<string[][]>([]);
  const [current, setCurrent] = useState("");
  const [round, setRound] = useState(1);
  const [errorMsg, setErrorMsg] = useState("");
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);
  const [swapMessage, setSwapMessage] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [letterStates, setLetterStates] = useState<Record<string, string>>({});
  const [shake, setShake] = useState(false); // NEW: Shake animation trigger

  const currentGuessRef = useRef("");

  // --- Socket Setup ---
  useEffect(() => {
    socket.connect();

    socket.on("connect", () => {
      setIsConnecting(false);
      setConnectError(false);
    });

    socket.on("connect_error", () => setConnectError(true));
    socket.on("disconnect", () => setIsConnecting(true));

    socket.on("room-created", ({ room, role }) => {
      setRoom(room);
      setRole(role);
      setErrorMsg("");
      setShowModal(true);
    });

    socket.on("room-joined", ({ room, role }) => {
      setRoom(room);
      setRole(role);
      setErrorMsg("");
    });

    socket.on("error", (msg) => setErrorMsg(msg));

    socket.on("game-started", () => {
      setStarted(true);
      setGuesses([]);
      setFeedbacks([]);
      setCurrent("");
      setGameOver(false);
      setWon(false);
    });

    socket.on("guess-result", ({ guess, feedback, won, over }) => {
      setGuesses((prev) => [...prev, guess]);
      setFeedbacks((prev) => [...prev, feedback]);
      setGameOver(over);
      setWon(won);

      setLetterStates((prev) => {
        const updated = { ...prev };
        guess.split("").forEach((ch, i) => {
          updated[ch] = feedback[i];
        });
        return updated;
      });
    });

    socket.on("roles-swapped", ({ newRole }) => {
      setRole(newRole);
      setLetterStates({});
      setSwapMessage(newRole === "setter" ? "You are now the Setter!" : "You are now the Guesser!");
      setTimeout(() => setSwapMessage(""), 3000);
      setStarted(false);
      setRound((r) => r + 1);
      if (newRole === "setter") setShowModal(true);
    });

    return () => {
      socket.disconnect();
      socket.removeAllListeners();
    };
  }, []);

  // --- Room Handlers ---
  const createRoom = () => socket.emit("create");
  const joinRoom = (roomCode: string) => socket.emit("join", { room: roomCode.toUpperCase() });

  // --- Handle Key Input ---
  const handleKey = useCallback(
    (key: string) => {
      if (gameOver || role !== "guesser" || !started) return;

      if (key === "BACKSPACE") {
        setCurrent((c) => c.slice(0, -1));
        return;
      }

      if (key === "ENTER") {
        if (current.length !== 5) return;

        if (!VALID_WORDS.has(current.toUpperCase())) {
          // Trigger shake animation
          setErrorMsg("Invalid word");
          setShake(true);
          setTimeout(() => setShake(false), 600);
          setTimeout(() => setErrorMsg(""), 1200);
          return;
        }

        socket.emit("guess", { room, guess: current.toUpperCase() });
        setCurrent("");
        return;
      }

      if (/^[A-Z]$/.test(key) && current.length < 5) {
        setCurrent((c) => c + key);
      }
    },
    [current, gameOver, role, started, room]
  );

  // --- Physical Keyboard Support ---
  useEffect(() => {
    const listener = (e: KeyboardEvent) => {
      if (role !== "guesser" || !started || gameOver) return;
      if (e.key === "Enter") handleKey("ENTER");
      else if (e.key === "Backspace") handleKey("BACKSPACE");
      else if (/^[a-zA-Z]$/.test(e.key)) handleKey(e.key.toUpperCase());
    };

    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, [handleKey, role, started, gameOver]);

  // --- Screens ---
  if (isConnecting)
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#121213] text-white">
        <h1 className="mb-2 text-4xl font-bold">Wordle Duel</h1>
        <p className="text-lg text-gray-400">Connecting…</p>
      </div>
    );

  if (connectError)
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#121213] text-white">
        <h1 className="mb-2 text-4xl font-bold">Wordle Duel</h1>
        <p className="text-lg text-red-500">Cannot connect</p>
      </div>
    );

  if (!room) return <Lobby onCreate={createRoom} onJoin={joinRoom} error={errorMsg} />;

  if (role === "guesser" && !started)
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#121213] text-white p-4">
        <h1 className="mb-2 text-4xl font-bold">Wordle Duel</h1>
        <p className="text-lg text-gray-400">
          Room: <span className="font-mono text-gray-300">{room}</span> • Round {round}
        </p>
        <p className="mt-4 text-lg text-gray-500">Waiting for setter to lock the word…</p>
      </div>
    );

  if (role === "guesser")
    return (
      <div className="flex min-h-screen flex-col items-center bg-[#121213] text-white p-4">
        <h1 className="mb-2 text-4xl font-bold">Wordle Duel</h1>
        <p className="text-lg text-gray-400">
          Room: <span className="font-mono text-gray-300">{room}</span> • Round {round}
        </p>

        <div className="flex-1 flex flex-col justify-between w-full items-center">
          <Board guesses={guesses} feedbacks={feedbacks} current={current} shake={shake} />
          <p className="mt-2 text-red-500 text-lg h-6">{errorMsg}</p>

          <div className="fixed bottom-0 left-0 right-0 bg-[#121213] px-1 sm:px-3 pb-safe pb-2 sm:pb-4">
            <div className="max-w-[500px] sm:max-w-[700px] mx-auto">
              {/* Mobile keyboard */}
              <div className="sm:hidden">
                <KeyboardMobile onKey={handleKey} letterStates={letterStates} disabled={gameOver} />
              </div>
              {/* Desktop keyboard */}
              <div className="hidden sm:block">
                <KeyboardDesktop onKey={handleKey} letterStates={letterStates} disabled={gameOver} />
              </div>
            </div>
          </div>
        </div>

        {gameOver && (
          <p className="mt-6 animate-pulse text-2xl font-semibold text-white">
            {swapMessage || (won ? "YOU WON!" : "YOU LOST!")}
          </p>
        )}
      </div>
    );

  if (role === "setter") {
    if (started)
      return (
        <div className="flex min-h-screen flex-col items-center bg-[#121213] text-white p-4">
          <h1 className="mb-2 text-4xl font-bold">Wordle Duel</h1>
          <p className="text-lg text-gray-400">
            Room: <span className="font-mono text-gray-300">{room}</span> • Round {round}
          </p>
          <Board guesses={guesses} feedbacks={feedbacks} current={current} />
        </div>
      );

    return (
      <div className="flex min-h-screen flex-col items-center bg-[#121213] text-white p-4">
        <h1 className="mb-2 text-4xl font-bold">Wordle Duel</h1>
        <p className="text-lg text-gray-400">
          Room: <span className="font-mono text-gray-300">{room}</span> • Round {round}
        </p>
        {showModal && <SetWordModal room={room} socket={socket} onClose={() => setShowModal(false)} />}
      </div>
    );
  }

  return null;
}
