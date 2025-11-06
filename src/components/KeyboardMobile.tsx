export default function KeyboardMobile({ onKey, letterStates = {}, disabled }) {
  const rows = [
    ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
    ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
    ["ENTER", "Z", "X", "C", "V", "B", "N", "M", "BACKSPACE"],
  ];

  const getKeyClass = (k) => {
    const s = letterStates[k];
    let base =
      "flex items-center justify-center rounded-md font-semibold uppercase select-none transition-colors duration-150 text-xs sm:text-sm md:text-base";
    let color = "";

    if (s === "correct") color = "bg-[#538d4e] text-white";
    else if (s === "present") color = "bg-[#b59f3b] text-white";
    else if (s === "absent") color = "bg-[#3a3a3c] text-white";
    else color = "bg-[#818384] text-white";

    if (disabled) color += " opacity-50 cursor-not-allowed";

    return `${base} ${color}`;
  };

  return (
    <div className="keyboard-container w-full max-w-md mx-auto space-y-2 px-2 sm:px-0 pb-[env(safe-area-inset-bottom)]">
      {rows.map((row, i) => (
        <div
          key={i}
          className={`flex justify-center gap-[0.25rem] ${
            i === 1 ? "px-2" : i === 2 ? "px-3" : ""
          }`}
        >
          {row.map((k) => (
            <button
              key={k}
              onClick={() => !disabled && onKey(k)}
              disabled={disabled}
              className={`${getKeyClass(k)} ${
                k === "ENTER" || k === "BACKSPACE"
                  ? "flex-[1.4] h-[52px]"
                  : "flex-1 h-[52px]"
              }`}
            >
              {k === "BACKSPACE" ? "⌫" : k}
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}
