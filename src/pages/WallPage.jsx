import { useEffect, useState } from "react";
import {
  collection,
  query,
  orderBy,
  limit,
  onSnapshot,
} from "firebase/firestore";
import { QRCodeSVG } from "qrcode.react";
import { Sparkles } from "lucide-react";
import { db } from "../lib/firebase";
import { CARD_THEMES } from "../components/KeepsakeCard";

const ROTATIONS = [
  "-rotate-1",
  "rotate-1",
  "-rotate-2",
  "rotate-2",
  "rotate-0",
];

export default function WallPage() {
  const [echoes, setEchoes] = useState([]);
  const joinUrl =
    typeof window !== "undefined"
      ? window.location.origin
      : "https://jc-echowall.vercel.app";

  useEffect(() => {
    const q = query(
      collection(db, "echoes"),
      orderBy("createdAt", "desc"),
      limit(60),
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const items = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setEchoes(items);
    });

    return () => unsubscribe();
  }, []);

  return (
    <div className="min-h-screen p-6 sm:p-10">
      <header className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4 mb-10 bg-white border-2 border-stone-900 px-6 py-4 rounded-3xl shadow-[5px_6px_0px_#1c1917]">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-4xl font-extrabold flex items-center gap-2 text-stone-900">
              <Sparkles className="w-7 h-7 text-amber-500" /> JC • EchoWall
            </h1>
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-200 border-2 border-stone-900 text-stone-900 text-xs font-extrabold">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 animate-pulse" />
              LIVE • {echoes.length} Notes
            </span>
          </div>
          <p className="text-stone-600 text-xs sm:text-sm font-medium mt-1">
            Doa & harapan yang terus bergaung sepanjang tahun — Scan QR di
            samping untuk ikutan nulis!
          </p>
        </div>

        <div className="flex items-center gap-3 bg-[#FAF7F2] border-2 border-stone-900 px-3.5 py-2 rounded-2xl">
          <QRCodeSVG
            value={joinUrl}
            size={52}
            bgColor="#FAF7F2"
            fgColor="#1c1917"
          />
          <div className="text-left">
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-amber-800">
              Scan to Join
            </p>
            <p className="text-xs font-bold text-stone-900 max-w-[140px] truncate">
              {joinUrl.replace(/^https?:\/\//, "")}
            </p>
          </div>
        </div>
      </header>

      {echoes.length === 0 ? (
        <div className="max-w-md mx-auto text-center py-20 bg-white rounded-3xl border-2 border-dashed border-stone-400 p-8">
          <p className="font-handwriting text-3xl font-bold text-stone-800">
            Papan masih kosong nih...
          </p>
          <p className="text-xs font-medium text-stone-500 mt-2">
            Scan QR di pojok kanan atas untuk tempel sticky note pertama!
          </p>
        </div>
      ) : (
        <main className="max-w-7xl mx-auto columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-6 space-y-6 pt-2">
          {echoes.map((item, idx) => {
            const style = CARD_THEMES[item.theme] || CARD_THEMES.butter;
            const rotation = ROTATIONS[idx % ROTATIONS.length];

            return (
              <div
                key={item.id}
                className={`relative break-inside-avoid rounded-[24px] p-6 pt-8 border-2 animate-pop-in transition-transform hover:scale-[1.03] hover:z-10 ${style.card} ${style.shadow} ${rotation}`}
              >
                <div
                  className={`washi-tape absolute -top-3 left-1/2 -translate-x-1/2 w-22 h-6 rounded-xs -rotate-1 ${style.tape}`}
                />

                <div className="flex items-center justify-between mb-2">
                  <span
                    className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border ${style.badge}`}
                  >
                    {item.category}
                  </span>
                  <span className="text-2xl">{item.sticker || "✨"}</span>
                </div>

                <p className="font-handwriting text-[26px] font-bold leading-[1.28] my-3 break-words">
                  “{item.message}”
                </p>

                <p className="text-xs font-extrabold opacity-80 pt-2.5 border-t border-dashed border-current/20">
                  — {item.senderName}
                </p>
              </div>
            );
          })}
        </main>
      )}
    </div>
  );
}
