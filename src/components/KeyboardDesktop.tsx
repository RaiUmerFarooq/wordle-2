export default function KeyboardDesktop({ onKey, letterStates = {}, disabled }) {
  const rows = [
    ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
    ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
    ["ENTER", "Z", "X", "C", "V", "B", "N", "M", "BACKSPACE"],
  ];

  const getKeyClass = (k: string) => {
    const s = letterStates[k];
    let base =
      "flex items-center justify-center rounded-md font-semibold uppercase select-none transition-all duration-150";
    let size =
      k === "ENTER" || k === "BACKSPACE"
        ? "w-[65px] h-[58px] text-sm"
        : "w-[42px] h-[58px] text-base";

    let color = "";
    if (s === "correct") color = "bg-[#538d4e] text-white";
    else if (s === "present") color = "bg-[#b59f3b] text-white";
    else if (s === "absent") color = "bg-[#3a3a3c] text-white";
    else color = "bg-[#818384] text-white";

    if (disabled) color += " opacity-50 cursor-not-allowed";

    return `${base} ${size} ${color}`;
  };

  return (
    <div className="mt-6 w-full max-w-[600px] mx-auto space-y-2">
      {rows.map((row, i) => (
        <div
          key={i}
          className={`flex justify-center gap-1 ${
            i === 1 ? "pl-6 pr-6" : i === 2 ? "pl-10 pr-10" : ""
          }`}
        >
          {row.map((k) => (
            <button
              key={k}
              onClick={() => !disabled && onKey(k)}
              disabled={disabled}
              className={getKeyClass(k)}
            >
              {k === "BACKSPACE" ? "⌫" : k}
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}
