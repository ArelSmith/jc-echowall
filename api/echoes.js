import {
  DOC_ID_REGEX,
  VALID_SESSIONS,
  createRateLimiter,
  getActiveSession,
  getAdminDb,
  getClientIp,
} from "./_firebaseAdmin.js";

const VALID_THEMES = new Set(["butter", "sky", "matcha", "peach", "lilac"]);
const VALID_STICKERS = new Set([
  "✨",
  "🙏",
  "🤍",
  "🔥",
  "🕊️",
  "⭐",
  "😊",
  "🌈",
]);
const DEFAULT_VERSE =
  "“Tuhan memberkati engkau dan melindungi engkau.” — Bilangan 6:24";
const VALID_VERSES = new Set([
  DEFAULT_VERSE,
  "“Sebab Aku ini mengetahui rancangan-rancangan apa yang ada pada-Ku mengenai kamu, yaitu rancangan damai sejahtera.” — Yeremia 29:11",
  "“Bersukacitalah dalam pengharapan, sabarlah dalam kesesakan, dan bertekunlah dalam doa!” — Roma 12:12",
  "“Segala perkara dapat kutanggung di dalam Dia yang memberi kekuatan kepadaku.” — Filipi 4:13",
  "“Serahkanlah segala kekuatiranmu kepada-Nya, sebab Ia yang memelihara kamu.” — 1 Petrus 5:7",
  "“Jangan seorangpun menganggap engkau rendah karena engkau muda. Jadilah teladan bagi orang-orang percaya.” — 1 Timotius 4:12",
]);

const MAX_SENDER_NAME = 24;
const MAX_GRATITUDE = 95;
const MAX_HOPE = 95;

// Generous limit per IP because ~300 attendees may share church WiFi NAT.
const createEchoLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 400,
});

function sanitizeText(value, { allowNewlines = false } = {}) {
  if (typeof value !== "string") return "";
  let cleaned = value.replace(/\r\n?/g, "\n");
  // eslint-disable-next-line no-control-regex
  cleaned = cleaned.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "");
  if (allowNewlines) {
    cleaned = cleaned.replace(/\n{3,}/g, "\n\n");
  } else {
    cleaned = cleaned.replace(/\n+/g, " ");
  }
  return cleaned.trim();
}

function formatEchoDoc(id, data = {}) {
  return {
    id,
    senderName: typeof data.senderName === "string" ? data.senderName : "",
    session: VALID_SESSIONS.has(data.session) ? data.session : "ibadah-1",
    visibility: data.visibility === "private" ? "private" : "public",
    gratitude2026:
      typeof data.gratitude2026 === "string" ? data.gratitude2026 : "",
    hope2027: typeof data.hope2027 === "string" ? data.hope2027 : "",
    theme: VALID_THEMES.has(data.theme) ? data.theme : "butter",
    sticker: VALID_STICKERS.has(data.sticker) ? data.sticker : "✨",
    verse: typeof data.verse === "string" ? data.verse : "",
  };
}

export default async function handler(req, res) {
  let db;
  try {
    db = getAdminDb();
  } catch (err) {
    console.error("Firebase Admin init error:", err);
    return res.status(500).json({ error: "Terjadi kesalahan pada server." });
  }

  if (req.method === "POST") {
    try {
      const clientIp = getClientIp(req);
      const limitResult = createEchoLimiter.hit(clientIp);
      if (!limitResult.allowed) {
        res.setHeader("Retry-After", String(limitResult.retryAfterSec));
        return res.status(429).json({
          error: "Terlalu banyak kiriman dalam waktu singkat. Coba lagi sebentar ya.",
        });
      }

      const body =
        req.body && typeof req.body === "object" && !Array.isArray(req.body)
          ? req.body
          : {};

      const rawSender = sanitizeText(body.senderName);
      const senderName = rawSender || "JC Youth";
      if (senderName.length > MAX_SENDER_NAME) {
        return res
          .status(400)
          .json({ error: `Nama maksimal ${MAX_SENDER_NAME} karakter.` });
      }

      const gratitude2026 = sanitizeText(body.gratitude2026, {
        allowNewlines: true,
      });
      if (!gratitude2026 || gratitude2026.length > MAX_GRATITUDE) {
        return res.status(400).json({
          error: `Syukur 2026 wajib diisi (maksimal ${MAX_GRATITUDE} karakter).`,
        });
      }

      const hope2027 = sanitizeText(body.hope2027, { allowNewlines: true });
      if (!hope2027 || hope2027.length > MAX_HOPE) {
        return res.status(400).json({
          error: `Harapan 2027 wajib diisi (maksimal ${MAX_HOPE} karakter).`,
        });
      }

      let verse = DEFAULT_VERSE;
      if (typeof body.verse === "string" && body.verse.trim()) {
        const candidateVerse = body.verse.trim();
        if (!VALID_VERSES.has(candidateVerse)) {
          return res.status(400).json({ error: "Ayat berkat tidak valid." });
        }
        verse = candidateVerse;
      }

      const visibility = body.visibility === "private" ? "private" : "public";
      const theme = VALID_THEMES.has(body.theme) ? body.theme : "butter";
      const sticker = VALID_STICKERS.has(body.sticker) ? body.sticker : "✨";

      const activeSession = await getActiveSession(db);
      const session = VALID_SESSIONS.has(activeSession)
        ? activeSession
        : "ibadah-1";

      const docRef = await db.collection("echoes").add({
        senderName,
        session,
        visibility,
        gratitude2026,
        hope2027,
        theme,
        sticker,
        verse,
        createdAt: new Date(),
      });

      return res.status(200).json({ id: docRef.id });
    } catch (err) {
      console.error("POST /api/echoes error:", err);
      return res.status(500).json({ error: "Terjadi kesalahan pada server." });
    }
  }

  if (req.method === "GET") {
    try {
      const { id, session } = req.query || {};

      if (id !== undefined) {
        res.setHeader("Cache-Control", "no-store");
        if (typeof id !== "string" || !DOC_ID_REGEX.test(id)) {
          return res.status(400).json({ error: "Invalid ID" });
        }

        const snap = await db.collection("echoes").doc(id).get();
        if (!snap.exists) {
          return res.status(404).json({ error: "Not found" });
        }

        return res.status(200).json(formatEchoDoc(snap.id, snap.data()));
      }

      const targetSession = VALID_SESSIONS.has(session)
        ? session
        : "ibadah-1";

      const snapshot = await db
        .collection("echoes")
        .where("visibility", "==", "public")
        .where("session", "==", targetSession)
        .orderBy("createdAt", "desc")
        .limit(500)
        .get();

      const echoes = snapshot.docs.map((doc) =>
        formatEchoDoc(doc.id, doc.data()),
      );

      return res.status(200).json({ echoes });
    } catch (err) {
      console.error("GET /api/echoes error:", err);
      return res.status(500).json({ error: "Terjadi kesalahan pada server." });
    }
  }

  return res.status(405).json({ error: "Method not allowed" });
}
