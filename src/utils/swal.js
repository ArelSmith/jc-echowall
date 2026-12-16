import Swal from "sweetalert2";

export const swalModal = Swal.mixin({
  buttonsStyling: false,
  reverseButtons: true,
  customClass: {
    popup:
      "!rounded-3xl !border-2 !border-stone-900 !bg-white !shadow-[5px_6px_0px_#1c1917] !p-6",
    title: "!text-lg !font-extrabold !text-stone-900",
    htmlContainer: "!text-xs !font-medium !text-stone-600 !leading-relaxed",
    actions: "!gap-2.5 !mt-5",
    confirmButton:
      "px-4 py-2.5 rounded-xl border-2 border-stone-900 bg-stone-900 hover:bg-stone-800 text-white text-xs font-extrabold transition cursor-pointer shadow-[2px_3px_0px_#f59e0b]",
    cancelButton:
      "px-4 py-2.5 rounded-xl border-2 border-stone-300 bg-[#FAF7F2] hover:border-stone-900 text-stone-700 text-xs font-extrabold transition cursor-pointer",
  },
});

export const swalDanger = Swal.mixin({
  buttonsStyling: false,
  reverseButtons: true,
  customClass: {
    popup:
      "!rounded-3xl !border-2 !border-stone-900 !bg-white !shadow-[5px_6px_0px_#1c1917] !p-6",
    title: "!text-lg !font-extrabold !text-stone-900",
    htmlContainer: "!text-xs !font-medium !text-stone-600 !leading-relaxed",
    actions: "!gap-2.5 !mt-5",
    confirmButton:
      "px-4 py-2.5 rounded-xl border-2 border-stone-900 bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold transition cursor-pointer shadow-[2px_3px_0px_#1c1917]",
    cancelButton:
      "px-4 py-2.5 rounded-xl border-2 border-stone-300 bg-[#FAF7F2] hover:border-stone-900 text-stone-700 text-xs font-extrabold transition cursor-pointer",
  },
});

export const swalToast = Swal.mixin({
  toast: true,
  position: "top-end",
  showConfirmButton: false,
  timer: 2200,
  timerProgressBar: true,
  customClass: {
    popup:
      "!rounded-2xl !border-2 !border-stone-900 !bg-white !shadow-[3px_4px_0px_#1c1917] !px-4 !py-3",
    title: "!text-xs !font-extrabold !text-stone-900",
  },
});
