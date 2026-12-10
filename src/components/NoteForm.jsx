import { Send, Shuffle, Globe, Lock } from "lucide-react";
import { CARD_THEMES, STICKERS } from "../constants/cardOptions";

export default function NoteForm({
  formData,
  onChangeField,
  onShuffleVerse,
  onSubmit,
  submitting,
  disabled,
  children,
}) {
  const { senderName, visibility, gratitude2026, hope2027, theme, sticker } =
    formData;

  return (
    <div className="bg-white border-2 border-stone-900 p-6 sm:p-7 rounded-3xl shadow-[5px_6px_0px_#1c1917]">
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <div className="flex justify-between items-center mb-1.5">
            <label className="text-xs font-extrabold uppercase tracking-wider text-stone-700">
              Nama Kamu
            </label>
            <span className="text-[11px] font-bold text-stone-400">
              {senderName.length}/24
            </span>
          </div>
          <input
            type="text"
            maxLength={24}
            placeholder="Misal: Arel (kosongin kalau mau anonim)"
            value={senderName}
            onChange={(e) => onChangeField("senderName", e.target.value)}
            disabled={disabled}
            className="w-full rounded-2xl bg-[#FAF7F2] border-2 border-stone-300 px-4 py-2.5 text-sm font-medium text-stone-900 focus:outline-none focus:border-stone-900 focus:bg-white transition"
          />
        </div>

        <div>
          <label className="block text-xs font-extrabold uppercase tracking-wider text-stone-700 mb-1.5">
            Kategori Visibilitas
          </label>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={disabled}
              onClick={() => onChangeField("visibility", "public")}
              className={`flex items-center justify-center gap-2 text-xs py-2.5 px-3 rounded-xl border-2 font-bold transition cursor-pointer ${
                visibility === "public"
                  ? "bg-stone-900 border-stone-900 text-white shadow-[2px_2px_0px_#f59e0b]"
                  : "bg-[#FAF7F2] border-stone-300 text-stone-700 hover:border-stone-900"
              }`}
            >
              <Globe className="w-3.5 h-3.5" /> Public
            </button>
            <button
              type="button"
              disabled={disabled}
              onClick={() => onChangeField("visibility", "private")}
              className={`flex items-center justify-center gap-2 text-xs py-2.5 px-3 rounded-xl border-2 font-bold transition cursor-pointer ${
                visibility === "private"
                  ? "bg-stone-900 border-stone-900 text-white shadow-[2px_2px_0px_#f59e0b]"
                  : "bg-[#FAF7F2] border-stone-300 text-stone-700 hover:border-stone-900"
              }`}
            >
              <Lock className="w-3.5 h-3.5" /> Private
            </button>
          </div>
          <p className="text-[11px] text-stone-500 mt-1.5 font-medium">
            {visibility === "public"
              ? "Catatanmu akan tampil di layar proyektor JC & dapat link simpanan."
              : "Catatanmu tidak tampil di layar umum, hanya bisa diakses lewat link pribadimu & didownload."}
          </p>
        </div>

        <div>
          <div className="flex justify-between items-center mb-1.5">
            <label className="text-xs font-extrabold text-stone-800">
              Hal apa yang kamu syukuri sepanjang 2026 ini?
            </label>
            <span className="text-[11px] font-bold text-stone-400">
              {gratitude2026.length}/95
            </span>
          </div>
          <textarea
            rows={2}
            maxLength={95}
            required
            placeholder="Tulis momen, berkat, atau hal yang bikin kamu bersyukur di 2026..."
            value={gratitude2026}
            onChange={(e) => onChangeField("gratitude2026", e.target.value)}
            disabled={disabled}
            className="w-full rounded-2xl bg-[#FAF7F2] border-2 border-stone-300 px-4 py-2.5 text-sm font-medium text-stone-900 focus:outline-none focus:border-stone-900 focus:bg-white transition resize-none"
          />
        </div>

        <div>
          <div className="flex justify-between items-center mb-1.5">
            <label className="text-xs font-extrabold text-stone-800">
              Hal apa yang menjadi harapan kamu di 2027 nanti?
            </label>
            <span className="text-[11px] font-bold text-stone-400">
              {hope2027.length}/95
            </span>
          </div>
          <textarea
            rows={2}
            maxLength={95}
            required
            placeholder="Tulis doa, target, atau harapanmu untuk tahun 2027..."
            value={hope2027}
            onChange={(e) => onChangeField("hope2027", e.target.value)}
            disabled={disabled}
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
                onClick={() => onChangeField("theme", key)}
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
                onClick={() => onChangeField("sticker", s.emoji)}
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
            onClick={onShuffleVerse}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-800 hover:text-stone-900 bg-amber-100/80 px-3 py-1.5 rounded-lg border border-amber-300 transition cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5" /> Acak ayat berkat di kartu
          </button>
        </div>

        {!disabled ? (
          <button
            type="submit"
            disabled={submitting || !gratitude2026.trim() || !hope2027.trim()}
            className="w-full bg-stone-900 hover:bg-stone-800 disabled:opacity-50 text-white font-extrabold py-3.5 rounded-2xl flex items-center justify-center gap-2 transition cursor-pointer shadow-[3px_4px_0px_#f59e0b]"
          >
            <Send className="w-4 h-4" />
            {submitting
              ? "Menyimpan..."
              : visibility === "public"
                ? "Tempel ke Layar & Buat Kartu"
                : "Simpan Catatan Pribadi & Buat Kartu"}
          </button>
        ) : (
          children
        )}
      </form>
    </div>
  );
}
