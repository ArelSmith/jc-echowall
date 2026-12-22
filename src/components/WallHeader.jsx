import { useEffect, useId, useRef } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Maximize2, Sparkles, X } from "lucide-react";

export default function WallHeader({ totalCount, joinUrl }) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const displayUrl = joinUrl.replace(/^https?:\/\//, "");

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;

    const isOutside = (e) => {
      const rect = dialog.getBoundingClientRect();
      return (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      );
    };

    let pressedOutside = false;
    const handlePointerDown = (e) => {
      pressedOutside = isOutside(e);
    };
    const handlePointerUp = (e) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener("pointerdown", handlePointerDown);
    dialog.addEventListener("pointerup", handlePointerUp);
    return () => {
      dialog.removeEventListener("pointerdown", handlePointerDown);
      dialog.removeEventListener("pointerup", handlePointerUp);
    };
  }, []);

  const handleOpenModal = () => {
    dialogRef.current?.showModal();
  };

  return (
    <>
      <header className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4 mb-10 bg-white border-2 border-stone-900 px-6 py-4 rounded-3xl shadow-[5px_6px_0px_#1c1917]">
        <div>
          <div className="flex flex-wrap items-center gap-3">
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

        <button
          type="button"
          onClick={handleOpenModal}
          aria-label="Perbesar QR code untuk bergabung"
          className="group flex items-center gap-3 bg-[#FAF7F2] hover:bg-amber-50 border-2 border-stone-900 px-3.5 py-2 rounded-2xl shadow-[3px_3px_0px_#1c1917] hover:-translate-y-0.5 hover:shadow-[4px_5px_0px_#1c1917] active:translate-y-0 active:shadow-[1px_1px_0px_#1c1917] transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
        >
          <QRCodeSVG
            value={joinUrl}
            size={52}
            bgColor="#FAF7F2"
            fgColor="#1c1917"
            className="shrink-0"
          />
          <div className="text-left">
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-amber-800 flex items-center gap-1">
              Scan to Join
              <Maximize2 className="w-3 h-3 opacity-70 group-hover:opacity-100 transition" />
            </p>
            <p className="text-xs font-bold text-stone-900 max-w-35 truncate">
              {displayUrl}
            </p>
          </div>
        </button>
      </header>

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        {...{ closedby: "any" }}
        className="m-auto w-[min(92vw,32rem)] bg-[#FAF7F2] border-2 border-stone-900 rounded-3xl p-6 sm:p-8 shadow-[7px_8px_0px_#1c1917] text-stone-900"
      >
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-widest text-amber-800">
              JC • EchoWall
            </p>
            <h1
              id={titleId}
              className="text-2xl sm:text-3xl font-extrabold text-stone-900 leading-tight"
            >
              Scan to Join
            </h1>
          </div>

          <form method="dialog">
            <button
              type="submit"
              autoFocus
              aria-label="Tutup modal QR"
              className="w-10 h-10 rounded-xl bg-white hover:bg-stone-900 hover:text-white border-2 border-stone-900 flex items-center justify-center transition cursor-pointer shadow-[2px_3px_0px_#1c1917]"
            >
              <X className="w-5 h-5" />
            </button>
          </form>
        </div>

        <div className="flex flex-col items-center text-center gap-5">
          <div className="bg-white border-2 border-stone-900 p-4 sm:p-5 rounded-3xl shadow-[5px_6px_0px_#1c1917]">
            <QRCodeSVG
              value={joinUrl}
              size={340}
              bgColor="#FFFFFF"
              fgColor="#1c1917"
              className="w-full h-auto max-w-[300px] sm:max-w-[340px]"
            />
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-extrabold uppercase tracking-wider text-stone-500">
              Atau buka link ini di browser
            </p>
            <p className="text-xl sm:text-3xl font-extrabold text-stone-900 tracking-tight break-all select-all bg-amber-200 border-2 border-stone-900 rounded-2xl px-4 py-2.5 shadow-[3px_4px_0px_#1c1917]">
              {displayUrl}
            </p>
          </div>
        </div>
      </dialog>
    </>
  );
}
