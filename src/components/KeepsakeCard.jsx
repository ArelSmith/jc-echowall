import { Sparkles } from "lucide-react";
import { CARD_THEMES } from "../constants/cardOptions";

export function KeepsakeCard({
  ref,
  senderName,
  gratitude2026,
  hope2027,
  theme = "butter",
  sticker = "✨",
  verse,
}) {
  const style = CARD_THEMES[theme] || CARD_THEMES.butter;

  return (
    <div className="p-2">
      <div
        ref={ref}
        style={{
          backgroundColor: "#FAF7F2",
          backgroundImage: "radial-gradient(#D6CFC2 1.3px, transparent 1.3px)",
          backgroundSize: "22px 22px",
        }}
        className="w-85 sm:w-90 aspect-9/16 px-6 py-14 flex flex-col items-center justify-between select-none overflow-hidden border border-stone-200/80"
      >
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-amber-200 border-2 border-stone-900 text-stone-900 text-[10px] font-extrabold tracking-wide whitespace-nowrap shadow-[2px_2px_0px_#1c1917]">
          <Sparkles className="w-3 h-3 shrink-0" /> JC • KEEPSAKE CAPSULE
        </div>

        <div
          className={`relative w-full rounded-[26px] p-5 pt-7 flex flex-col justify-between border-2 transition-colors duration-200 ${style.card} ${style.shadow}`}
        >
          <div
            className={`washi-tape absolute -top-3 left-1/2 -translate-x-1/2 w-24 h-6 rounded-xs -rotate-2 shadow-xs ${style.tape}`}
          />

          <div className="flex items-center justify-between text-[10px] font-extrabold tracking-wider uppercase opacity-75">
            <span className="flex items-center gap-1 whitespace-nowrap">
              <Sparkles className="w-3 h-3 shrink-0" /> JC • Keepsake Capsule
            </span>
          </div>

          <div className="my-3.5 space-y-3 relative">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1">
                <span
                  className={`inline-block text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full border mb-1 ${style.badge}`}
                >
                  2026
                </span>
                <p className="font-handwriting text-[21px] font-bold leading-[1.2] whitespace-pre-line wrap-break-word">
                  “
                  {gratitude2026 ||
                    "Hal yang paling aku syukuri sepanjang 2026..."}
                  ”
                </p>
              </div>
              <span className="text-2xl leading-none drop-shadow-xs transform rotate-6 shrink-0">
                {sticker}
              </span>
            </div>

            <div className="pt-2 border-t border-current/15">
              <span
                className={`inline-block text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full border mb-1 ${style.badge}`}
              >
                2027
              </span>
              <p className="font-handwriting text-[21px] font-bold leading-[1.2] whitespace-pre-line wrap-break-word">
                “{hope2027 || "Doa dan harapanku di tahun 2027 nanti..."}”
              </p>
            </div>
          </div>

          <div className="pt-2.5 border-t-2 border-dashed border-current/20 flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0 flex-1">
                <p className="text-[9px] uppercase tracking-wider font-bold opacity-60">
                  Written by
                </p>
                <p className="font-extrabold text-xs leading-snug wrap-break-word">
                  {senderName?.trim() || "JC Youth"}
                </p>
              </div>
              <span className="shrink-0 whitespace-nowrap text-[9px] font-bold px-2 py-0.5 rounded-full bg-white/60 border border-current/10">
                #EchoesInto2027
              </span>
            </div>

            <p className="text-[10px] font-medium italic opacity-80 leading-snug">
              {verse}
            </p>
          </div>
        </div>

        <p className="text-[10px] font-bold tracking-widest uppercase text-stone-400">
          JC EchoWall
        </p>
      </div>
    </div>
  );
}
