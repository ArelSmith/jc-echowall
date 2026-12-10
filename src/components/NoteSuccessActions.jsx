import { useState } from "react";
import {
  CheckCircle2,
  Copy,
  Check,
  ExternalLink,
  Download,
  RotateCcw,
} from "lucide-react";

export default function NoteSuccessActions({
  visibility,
  createdId,
  onDownload,
  onReset,
}) {
  const [copied, setCopied] = useState(false);
  const detailUrl = `${window.location.origin}/note/${createdId}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(detailUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      console.error("Failed to copy link to clipboard: ", err);
    }
  };

  return (
    <div className="space-y-3 pt-1">
      <div className="flex items-center gap-2 text-emerald-950 text-xs font-bold bg-emerald-200 border-2 border-stone-900 px-3.5 py-2.5 rounded-xl">
        <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-700" />
        <span>
          {visibility === "public"
            ? "Catatanmu sudah tayang di layar EchoWall!"
            : "Catatan pribadimu tersimpan aman!"}
        </span>
      </div>

      <div className="bg-[#FAF7F2] border-2 border-stone-900 p-3 rounded-2xl space-y-2">
        <p className="text-[11px] font-extrabold uppercase tracking-wider text-stone-700">
          Link Detail Catatanmu (Simpan / Bookmark Link Ini!)
        </p>
        <div className="flex items-center gap-2">
          <input
            type="text"
            readOnly
            value={detailUrl}
            className="w-full bg-white border border-stone-300 rounded-xl px-3 py-2 text-xs font-mono text-stone-700 focus:outline-none"
          />
          <button
            type="button"
            onClick={handleCopyLink}
            className="shrink-0 bg-stone-900 text-white px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 hover:bg-stone-700 transition cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" /> Disalin
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" /> Copy
              </>
            )}
          </button>
        </div>
        <a
          href={`/note/${createdId}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-xs font-bold text-amber-800 hover:underline"
        >
          Buka halaman detail kartu <ExternalLink className="w-3 h-3" />
        </a>
      </div>

      <button
        type="button"
        onClick={onDownload}
        className="w-full bg-emerald-500 hover:bg-emerald-400 text-stone-950 border-2 border-stone-900 font-extrabold py-3.5 rounded-2xl flex items-center justify-center gap-2 transition cursor-pointer shadow-[3px_4px_0px_#1c1917]"
      >
        <Download className="w-4 h-4" />
        Download Capsule mu!
      </button>

      <button
        type="button"
        onClick={onReset}
        className="w-full text-stone-500 hover:text-stone-900 text-xs font-bold py-2 flex items-center justify-center gap-1.5 cursor-pointer"
      >
        <RotateCcw className="w-3.5 h-3.5" /> Tulis satu catatan lagi
      </button>
    </div>
  );
}
