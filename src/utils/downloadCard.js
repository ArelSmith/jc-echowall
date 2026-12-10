import { toPng } from "html-to-image";

export async function downloadCardAsPng(element, senderName) {
  if (!element) return;

  const dataUrl = await toPng(element, {
    pixelRatio: 3,
    cacheBust: true,
    includeQueryParams: true,
  });

  const link = document.createElement("a");
  const safeName = (senderName?.trim() || "jc-youth")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "-");

  link.download = `jc-keepsake-capsule-${safeName}.png`;
  link.href = dataUrl;
  link.click();
}
