import { QRCodeSVG } from "qrcode.react";
import { Sparkles } from "lucide-react";

export default function WallHeader({ totalCount, joinUrl }) {
  return (
    <header className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4 mb-10 bg-white border-2 border-stone-900 px-6 py-4 rounded-3xl shadow-[5px_6px_0px_#1c1917]">
      <div>
        <div className="flex items-center gap-3">
          <h1 className="text-2xl sm:text-4xl font-extrabold flex items-center gap-2 text-stone-900">
            <Sparkles className="w-7 h-7 text-amber-500" /> JC • EchoWall
          </h1>
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-200 border-2 border-stone-900 text-stone-900 text-xs font-extrabold">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 animate-pulse" />
            LIVE • {totalCount} Public Notes
          </span>
        </div>
        <p className="text-stone-600 text-xs sm:text-sm font-medium mt-1">
          Smile! Semua yang kamu tulis akan tampil di layar <br />
          Scan QR di samping untuk ikutan yuk!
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
          <p className="text-xs font-bold text-stone-900 max-w-35 truncate">
            {joinUrl.replace(/^https?:\/\//, "")}
          </p>
        </div>
      </div>
    </header>
  );
}
