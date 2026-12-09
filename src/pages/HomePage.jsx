import React, { useRef, useState } from "react";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { toPng } from "html-to-image";
import {
  Download,
  Send,
  CheckCircle2,
  Shuffle,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { db } from "../lib/firebase";
import {
  KeepsakeCard,
  CARD_THEMES,
  STICKERS,
} from "../components/KeepsakeCard";

const VERSES = [
  "“Tuhan memberkati engkau dan melindungi engkau.” — Bilangan 6:24",
  "“Sebab Aku ini mengetahui rancangan-rancangan apa yang ada pada-Ku mengenai kamu, yaitu rancangan damai sejahtera.” — Yeremia 29:11",
  "“Bersukacitalah dalam pengharapan, sabarlah dalam kesesakan, dan bertekunlah dalam doa!” — Roma 12:12",
  "“Segala perkara dapat kutanggung di dalam Dia yang memberi kekuatan kepadaku.” — Filipi 4:13",
  "“Serahkanlah segala kekuatiranmu kepada-Nya, sebab Ia yang memelihara kamu.” — 1 Petrus 5:7",
  "“Jangan seorangpun menganggap engkau rendah karena engkau muda. Jadilah teladan bagi orang-orang percaya.” — 1 Timotius 4:12",
];

const CATEGORIES = ["Doa & Harapan", "Ucapan Syukur", "Refleksi"];

export default function HomePage() {
  const [senderName, setSenderName] = useState("");
  const [category, setCategory] = useState("Doa & Harapan");
  const [message, setMessage] = useState("");
  const [theme, setTheme] = useState("butter");
  const [sticker, setSticker] = useState("✨");
  const [verseIndex, setVerseIndex] = useState(0);

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const cardRef = useRef(null);

  const handleShuffleVerse = () => {
    setVerseIndex((prev) => (prev + 1) % VERSES.length);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;

    setSubmitting(true);
    try {
      await addDoc(collection(db, "echoes"), {
        senderName: senderName.trim() || "JC Youth",
        category,
        message: message.trim(),
        theme,
        sticker,
        verse: VERSES[verseIndex],
        createdAt: serverTimestamp(),
      });
      setSubmitted(true);
    } catch (err) {
      console.error("Gagal kirim:", err);
      alert("Gagal mengirim pesan. Coba cek koneksi internetmu ya!");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownload = async () => {
    if (!cardRef.current) return;
    try {
      const dataUrl = await toPng(cardRef.current, {
        pixelRatio: 2,
        cacheBust: true,
      });
      const link = document.createElement("a");
      const safeName = (senderName.trim() || "jc-youth")
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "-");
      link.download = `jc-echowall-${safeName}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error("Gagal export PNG:", err);
    }
  };

  const handleReset = () => {
    setMessage("");
    setSubmitted(false);
  };

  return (
    <div className="min-h-screen py-8 px-4 sm:py-12">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-9">
          <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-amber-200 border-2 border-stone-900 text-stone-900 text-xs font-extrabold tracking-wide shadow-[2px_3px_0px_#1c1917] mb-3">
            <Sparkles className="w-3.5 h-3.5" /> JC YEAR-END SERVICE 2026
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-stone-900">
            JC • EchoWall
          </h1>
          <p className="text-stone-600 text-sm sm:text-base mt-2 max-w-md mx-auto font-medium">
            Tempel doa & ucapan syukurmu ke layar gereja, terus simpan kartunya
            buat kenang-kenangan!
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 items-start">
          <div className="bg-white border-2 border-stone-900 p-6 sm:p-7 rounded-3xl shadow-[5px_6px_0px_#1c1917]">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider text-stone-700 mb-1.5">
                  Nama Kamu
                </label>
                <input
                  type="text"
                  maxLength={35}
                  placeholder="Misal: Arel (kosongin kalau mau anonim)"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  disabled={submitted}
                  className="w-full rounded-2xl bg-[#FAF7F2] border-2 border-stone-300 px-4 py-2.5 text-sm font-medium text-stone-900 focus:outline-none focus:border-stone-900 focus:bg-white transition"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider text-stone-700 mb-1.5">
                  Kategori
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      disabled={submitted}
                      onClick={() => setCategory(cat)}
                      className={`text-xs py-2.5 px-2 rounded-xl border-2 font-bold transition cursor-pointer ${
                        category === cat
                          ? "bg-stone-900 border-stone-900 text-white shadow-[2px_2px_0px_#f59e0b]"
                          : "bg-[#FAF7F2] border-stone-300 text-stone-700 hover:border-stone-900"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="text-xs font-extrabold uppercase tracking-wider text-stone-700">
                    Isi Doa / Pesan
                  </label>
                  <span className="text-[11px] font-bold text-stone-400">
                    {message.length}/200
                  </span>
                </div>
                <textarea
                  rows={3}
                  maxLength={200}
                  required
                  placeholder="Tulis doa, harapan, atau hal yang paling kamu syukuri tahun ini..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  disabled={submitted}
                  className="w-full rounded-2xl bg-[#FAF7F2] border-2 border-stone-300 px-4 py-2.5 text-sm font-medium text-stone-900 focus:outline-none focus:border-stone-900 focus:bg-white transition resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider text-stone-700 mb-1.5">
                  Warna Sticky Note
                </label>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(CARD_THEMES).map(([key, item]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setTheme(key)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border-2 transition cursor-pointer ${
                        theme === key
                          ? "border-stone-900 bg-stone-100 text-stone-900 shadow-[2px_2px_0px_#1c1917]"
                          : "border-stone-200 bg-white text-stone-600 hover:border-stone-400"
                      }`}
                    >
                      <span
                        className={`w-3.5 h-3.5 rounded-full border border-stone-900/30 ${item.dot}`}
                      />
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider text-stone-700 mb-1.5">
                  Tempel Stiker
                </label>
                <div className="flex gap-2 flex-wrap">
                  {STICKERS.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSticker(s.emoji)}
                      className={`w-10 h-10 rounded-xl text-lg flex items-center justify-center border-2 transition cursor-pointer ${
                        sticker === s.emoji
                          ? "border-stone-900 bg-amber-200 shadow-[2px_2px_0px_#1c1917] -translate-y-0.5"
                          : "border-stone-200 bg-[#FAF7F2] hover:border-stone-400"
                      }`}
                    >
                      {s.emoji}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-1">
                <button
                  type="button"
                  onClick={handleShuffleVerse}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-800 hover:text-stone-900 bg-amber-100/80 px-3 py-1.5 rounded-lg border border-amber-300 transition cursor-pointer"
                >
                  <Shuffle className="w-3.5 h-3.5" /> Acak ayat berkat di kartu
                </button>
              </div>

              {!submitted ? (
                <button
                  type="submit"
                  disabled={submitting || !message.trim()}
                  className="w-full bg-stone-900 hover:bg-stone-800 disabled:opacity-50 text-white font-extrabold py-3.5 rounded-2xl flex items-center justify-center gap-2 transition cursor-pointer shadow-[3px_4px_0px_#f59e0b]"
                >
                  <Send className="w-4 h-4" />
                  {submitting
                    ? "Menempel ke Wall..."
                    : "Tempel ke Layar & Buat Kartu"}
                </button>
              ) : (
                <div className="space-y-2.5 pt-1">
                  <div className="flex items-center gap-2 text-emerald-950 text-xs font-bold bg-emerald-200 border-2 border-stone-900 px-3.5 py-2.5 rounded-xl">
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-700" />
                    <span>
                      Mantap! Catatanmu udah nempel di layar EchoWall.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleDownload}
                    className="w-full bg-emerald-500 hover:bg-emerald-400 text-stone-950 border-2 border-stone-900 font-extrabold py-3.5 rounded-2xl flex items-center justify-center gap-2 transition cursor-pointer shadow-[3px_4px_0px_#1c1917]"
                  >
                    <Download className="w-4 h-4" />
                    Download Kartu Kenang-Kenangan (PNG)
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="w-full text-stone-500 hover:text-stone-900 text-xs font-bold py-2 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Tulis satu catatan
                    lagi
                  </button>
                </div>
              )}
            </form>
          </div>

          <div className="flex flex-col items-center">
            <span className="text-[11px] font-extrabold uppercase tracking-widest text-stone-500 mb-2">
              Live Preview Kartu Kamu
            </span>
            <KeepsakeCard
              ref={cardRef}
              senderName={senderName}
              category={category}
              message={message}
              theme={theme}
              sticker={sticker}
              verse={VERSES[verseIndex]}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
