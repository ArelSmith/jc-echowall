import { CARD_THEMES, ROTATIONS } from "../constants/cardOptions";

export default function StickyNoteItem({ item, index }) {
  const style = CARD_THEMES[item.theme] || CARD_THEMES.butter;
  const rotation = ROTATIONS[index % ROTATIONS.length];

  return (
    <div
      className={`relative break-inside-avoid rounded-3xl p-6 pt-8 border-2 animate-pop-in transition-transform hover:scale-[1.03] hover:z-10 ${style.card} ${style.shadow} ${rotation}`}
    >
      <div
        className={`washi-tape absolute -top-3 left-1/2 -translate-x-1/2 w-22 h-6 rounded-xs -rotate-1 ${style.tape}`}
      />

      <div className="flex items-center justify-between mb-2">
        <span
          className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border ${style.badge}`}
        >
          2026
        </span>
        <span className="text-2xl">{item.sticker || "✨"}</span>
      </div>

      <p className="font-handwriting text-[23px] font-bold leading-tight mb-3 wrap-break-word">
        “{item.gratitude2026}”
      </p>

      <div className="pt-2.5 border-t border-current/15 mb-3">
        <span
          className={`inline-block text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border mb-1 ${style.badge}`}
        >
          2027
        </span>
        <p className="font-handwriting text-[23px] font-bold leading-tight wrap-break-word">
          “{item.hope2027}”
        </p>
      </div>

      <p className="text-xs font-extrabold opacity-80 pt-2 border-t border-dashed border-current/20">
        Written by {item.senderName}
      </p>
    </div>
  );
}
