import { useRef, useState } from "react";
import { VERSES } from "../constants/cardOptions";
import { useCreateEcho } from "../hooks/useEchoes";
import Header from "../components/Header";
import NoteForm from "../components/NoteForm";
import NoteSuccessActions from "../components/NoteSuccessActions";
import { KeepsakeCard } from "../components/KeepsakeCard";
import { downloadCardAsPng } from "../utils/downloadCard";
import { swalModal } from "../utils/swal";

export default function HomePage() {
  const [formData, setFormData] = useState({
    senderName: "",
    visibility: "public",
    gratitude2026: "",
    hope2027: "",
    theme: "butter",
    sticker: "✨",
  });
  const [verseIndex, setVerseIndex] = useState(0);
  const [createdId, setCreatedId] = useState(null);

  const { createEcho, submitting } = useCreateEcho();
  const cardRef = useRef(null);

  const handleFieldChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleShuffleVerse = () => {
    setVerseIndex((prev) => (prev + 1) % VERSES.length);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.gratitude2026.trim() || !formData.hope2027.trim()) return;

    try {
      const id = await createEcho({
        senderName: formData.senderName.trim() || "Anonim nih...",
        visibility: formData.visibility,
        gratitude2026: formData.gratitude2026.trim(),
        hope2027: formData.hope2027.trim(),
        theme: formData.theme,
        sticker: formData.sticker,
        verse: VERSES[verseIndex],
      });
      setCreatedId(id);
    } catch (err) {
      console.error("Gagal kirim:", err);
      swalModal.fire({
        icon: "error",
        title: "Gagal Menyimpan Catatan",
        text: "Coba cek koneksi internetmu ya!",
        confirmButtonText: "Oke",
      });
    }
  };

  const handleDownload = async () => {
    if (!cardRef.current) return;
    try {
      await downloadCardAsPng(
        cardRef.current,
        formData.senderName.trim() || "Anonim",
      );
    } catch (err) {
      console.error("Gagal export PNG:", err);
    }
  };

  const handleReset = () => {
    setFormData((prev) => ({ ...prev, gratitude2026: "", hope2027: "" }));
    setCreatedId(null);
  };

  const isSubmitted = Boolean(createdId);

  return (
    <div className="min-h-screen py-8 px-4 sm:py-12">
      <div className="max-w-4xl mx-auto">
        <Header
          title="JC • EchoWall"
          subtitle="Yuk kita throwback sejenak momen momen berkesan di 2026 & hal hal yang jadi harapan kamu di 2027 nanti!"
        />

        <div className="grid md:grid-cols-2 gap-8 items-start">
          <NoteForm
            formData={formData}
            onChangeField={handleFieldChange}
            onShuffleVerse={handleShuffleVerse}
            onSubmit={handleSubmit}
            submitting={submitting}
            disabled={isSubmitted}
          >
            <NoteSuccessActions
              visibility={formData.visibility}
              createdId={createdId}
              onDownload={handleDownload}
              onReset={handleReset}
            />
          </NoteForm>

          <div className="flex flex-col items-center">
            <span className="text-[11px] font-extrabold uppercase tracking-widest text-stone-500 mb-2">
              Live Preview Kartu Kamu
            </span>
            <KeepsakeCard
              ref={cardRef}
              senderName={formData.senderName}
              visibility={formData.visibility}
              gratitude2026={formData.gratitude2026}
              hope2027={formData.hope2027}
              theme={formData.theme}
              sticker={formData.sticker}
              verse={VERSES[verseIndex]}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
