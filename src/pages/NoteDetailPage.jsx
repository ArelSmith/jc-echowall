import { useRef, useState } from "react";
import { useParams, Link } from "react-router";
import { Download, ArrowLeft, Copy, Check } from "lucide-react";
import { useEchoDetail } from "../hooks/useEchoes";
import { KeepsakeCard } from "../components/KeepsakeCard";
import { downloadCardAsPng } from "../utils/downloadCard";

export default function NoteDetailPage() {
  const { id } = useParams();
  const { note, loading } = useEchoDetail(id);
  const [copied, setCopied] = useState(false);

  const cardRef = useRef(null);

  const handleDownload = async () => {
    try {
      await downloadCardAsPng(cardRef.current, note?.senderName);
    } catch (err) {
      console.error("Gagal export PNG:", err);
    }
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      console.error("Gagal copy:", err);
    }
  };

  return (
    <div className="min-h-screen py-10 px-4 flex flex-col items-center justify-center">
      <div className="w-full max-w-md flex flex-col items-center">
        {loading ? (
          <div className="bg-white border-2 border-stone-900 rounded-3xl p-8 text-center w-full shadow-[4px_5px_0px_#1c1917]">
            <p className="font-bold text-stone-700 text-sm">
              Membuka kapsul catatan...
            </p>
          </div>
        ) : !note ? (
          <div className="bg-white border-2 border-stone-900 rounded-3xl p-8 text-center w-full shadow-[4px_5px_0px_#1c1917] space-y-4">
            <p className="font-handwriting text-3xl font-bold text-stone-900">
              Catatan tidak ditemukan
            </p>
            <p className="text-xs text-stone-600">
              Link mungkin salah atau catatan sudah tidak tersedia.
            </p>
            <Link
              to="/"
              className="inline-flex items-center gap-2 bg-stone-900 text-white text-xs font-bold px-4 py-2.5 rounded-xl"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Halaman Utama
            </Link>
          </div>
        ) : (
          <>
            <h1 className="text-3xl sm:text-3xl font-extrabold tracking-tight text-stone-900 text-center">
              Hai {note.senderName?.trim() || "Anonim"}, catatanmu sudah siap!
              boleh disimpan yaa!
            </h1>
            <KeepsakeCard
              ref={cardRef}
              senderName={note.senderName}
              visibility={note.visibility}
              gratitude2026={note.gratitude2026}
              hope2027={note.hope2027}
              theme={note.theme}
              sticker={note.sticker}
              verse={note.verse}
            />

            <div className="w-full max-w-90 mt-5 space-y-2.5">
              <button
                type="button"
                onClick={handleDownload}
                className="w-full bg-emerald-500 hover:bg-emerald-400 text-stone-950 border-2 border-stone-900 font-extrabold py-3.5 rounded-2xl flex items-center justify-center gap-2 transition cursor-pointer shadow-[3px_4px_0px_#1c1917]"
              >
                <Download className="w-4 h-4" />
                Download Capsulemu!
              </button>

              <button
                type="button"
                onClick={handleCopyUrl}
                className="w-full bg-white hover:bg-stone-100 text-stone-900 border-2 border-stone-900 font-bold py-3 rounded-2xl flex items-center justify-center gap-2 text-xs transition cursor-pointer shadow-[3px_4px_0px_#1c1917]"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-600" /> Link Tersalin
                    ke Clipboard!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" /> Salin Link Capsule Ini
                  </>
                )}
              </button>

              <div className="text-center pt-2">
                <Link
                  to="/"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-600 hover:text-stone-900"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Buat capsule baru
                </Link>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
