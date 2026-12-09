import React, { forwardRef } from "react";
import { Sparkles } from "lucide-react";

export const CARD_THEMES = {
  butter: {
    label: "Butter",
    dot: "bg-[#FDE047]",
    card: "bg-[#FEF9C3] border-[#FACC15] text-[#422006]",
    tape: "bg-[#F59E0B]/45",
    badge: "bg-[#FEF08A] text-[#854D0E] border-[#EAB308]/40",
    shadow: "shadow-[4px_6px_0px_#EAB308]",
  },
  sky: {
    label: "Sky",
    dot: "bg-[#7DD3FC]",
    card: "bg-[#E0F2FE] border-[#38BDF8] text-[#082F49]",
    tape: "bg-[#0284C7]/40",
    badge: "bg-[#BAE6FD] text-[#075985] border-[#0284C7]/30",
    shadow: "shadow-[4px_6px_0px_#38BDF8]",
  },
  matcha: {
    label: "Matcha",
    dot: "bg-[#86EFAC]",
    card: "bg-[#DCFCE7] border-[#4ADE80] text-[#052E16]",
    tape: "bg-[#16A34A]/40",
    badge: "bg-[#BBF7D0] text-[#166534] border-[#16A34A]/30",
    shadow: "shadow-[4px_6px_0px_#4ADE80]",
  },
  peach: {
    label: "Peach",
    dot: "bg-[#FDA4AF]",
    card: "bg-[#FFE4E6] border-[#FB7185] text-[#4C0519]",
    tape: "bg-[#E11D48]/40",
    badge: "bg-[#FECDD3] text-[#9F1239] border-[#E11D48]/30",
    shadow: "shadow-[4px_6px_0px_#FB7185]",
  },
  lilac: {
    label: "Lilac",
    dot: "bg-[#D8B4FE]",
    card: "bg-[#F3E8FF] border-[#C084FC] text-[#3B0764]",
    tape: "bg-[#9333EA]/40",
    badge: "bg-[#E9D5FF] text-[#6B21A8] border-[#9333EA]/30",
    shadow: "shadow-[4px_6px_0px_#C084FC]",
  },
};

export const STICKERS = [
  { id: "sparkle", emoji: "✨" },
  { id: "pray", emoji: "🙏" },
  { id: "heart", emoji: "🤍" },
  { id: "fire", emoji: "🔥" },
  { id: "dove", emoji: "🕊️" },
  { id: "star", emoji: "⭐" },
  { id: "smile", emoji: "😊" },
  { id: "rainbow", emoji: "🌈" },
];

export const KeepsakeCard = forwardRef(
  (
    {
      senderName,
      category,
      message,
      theme = "butter",
      sticker = "✨",
      verse = "“Tuhan memberkati engkau dan melindungi engkau.” — Bilangan 6:24",
    },
    ref,
  ) => {
    const style = CARD_THEMES[theme] || CARD_THEMES.butter;

    return (
      <div className="pt-4 pb-2 px-2">
        <div
          ref={ref}
          className={`relative w-full max-w-[350px] aspect-[4/5] rounded-[26px] p-7 pt-9 flex flex-col justify-between border-2 select-none transition-colors duration-200 ${style.card} ${style.shadow}`}
        >
          <div
            className={`washi-tape absolute -top-3.5 left-1/2 -translate-x-1/2 w-28 h-7 rounded-xs -rotate-2 shadow-xs ${style.tape}`}
          />

          <div className="flex items-center justify-between text-[11px] font-extrabold tracking-wider uppercase opacity-75">
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> JC • EchoWall
            </span>
            <span className="px-2 py-0.5 rounded-md bg-white/50">2026</span>
          </div>

          <div className="my-auto py-3">
            <div className="flex items-center justify-between mb-3">
              <span
                className={`inline-block text-[11px] font-bold px-3 py-1 rounded-full border ${style.badge}`}
              >
                {category}
              </span>
              <span className="text-3xl leading-none drop-shadow-xs transform rotate-6">
                {sticker}
              </span>
            </div>

            <p className="font-handwriting text-[28px] sm:text-[31px] font-bold leading-[1.28] whitespace-pre-line break-words">
              “
              {message ||
                "Tulis doa, harapan, atau hal yang paling kamu syukuri tahun ini..."}
              ”
            </p>
          </div>

          <div className="pt-3.5 border-t-2 border-dashed border-current/20 space-y-2">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-wider font-bold opacity-60">
                  Written by
                </p>
                <p className="font-extrabold text-sm">
                  {senderName?.trim() || "JC Youth"}
                </p>
              </div>
              <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-white/60 border border-current/10">
                #EchoesInto2027
              </span>
            </div>

            <p className="text-[11px] font-medium italic opacity-80 leading-snug">
              {verse}
            </p>
          </div>
        </div>
      </div>
    );
  },
);

KeepsakeCard.displayName = "KeepsakeCard";
