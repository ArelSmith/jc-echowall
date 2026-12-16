import { usePublicEchoes } from "../hooks/useEchoes";
import WallHeader from "../components/WallHeader";
import StickyNoteItem from "../components/StickyNoteItem";

export default function WallPage({ session = "ibadah-1" }) {
  const { echoes } = usePublicEchoes(session);
  const joinUrl =
    typeof window !== "undefined"
      ? window.location.origin
      : "https://jc-echowall.vercel.app";

  return (
    <div className="min-h-screen p-6 sm:p-10">
      <WallHeader totalCount={echoes.length} joinUrl={joinUrl} />

      {echoes.length === 0 ? (
        <div className="max-w-md mx-auto text-center py-20 bg-white rounded-3xl border-2 border-dashed border-stone-400 p-8">
          <p className="font-handwriting text-3xl font-bold text-stone-800">
            Papan masih kosong nih...
          </p>
          <p className="text-xs font-medium text-stone-500 mt-2">
            Scan QR di pojok kanan atas untuk tempel sticky note public pertama!
          </p>
        </div>
      ) : (
        <main className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-7 items-start pt-4">
          {echoes.map((item, idx) => (
            <StickyNoteItem key={item.id} item={item} index={idx} />
          ))}
        </main>
      )}
    </div>
  );
}
