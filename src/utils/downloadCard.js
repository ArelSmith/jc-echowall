import { getFontEmbedCSS, toPng } from "html-to-image";

let cachedFontEmbedCSS = null;

export async function downloadCardAsPng(element, senderName) {
  if (!element) return;

  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  if (cachedFontEmbedCSS === null) {
    try {
      cachedFontEmbedCSS = await getFontEmbedCSS(element);
    } catch {
      cachedFontEmbedCSS = "";
    }
  }

  const options = {
    pixelRatio: 3,
    cacheBust: false,
    ...(cachedFontEmbedCSS ? { fontEmbedCSS: cachedFontEmbedCSS } : {}),
  };

  // Warm-up render ensures embedded webfonts are decoded before the final PNG capture.
  await toPng(element, options);
  const dataUrl = await toPng(element, options);

  const link = document.createElement("a");
  const safeName = (senderName?.trim() || "jc-youth")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "-");

  link.download = `jc-keepsake-capsule-${safeName}.png`;
  link.href = dataUrl;
  link.click();
}
