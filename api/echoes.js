import {
  DOC_ID_REGEX,
  VALID_SESSIONS,
  getActiveSession,
  getAdminDb,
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

const MAX_SENDER_NAME = 24;
const MAX_GRATITUDE = 95;
const MAX_HOPE = 95;
const MAX_VERSE = 220;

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
      const body = req.body || {};

      const rawSender =
        typeof body.senderName === "string" ? body.senderName.trim() : "";
      const senderName = rawSender || "JC Youth";
      if (senderName.length > MAX_SENDER_NAME) {
        return res
          .status(400)
          .json({ error: `Nama maksimal ${MAX_SENDER_NAME} karakter.` });
      }

      const gratitude2026 =
        typeof body.gratitude2026 === "string"
          ? body.gratitude2026.trim()
          : "";
      if (!gratitude2026 || gratitude2026.length > MAX_GRATITUDE) {
        return res.status(400).json({
          error: `Syukur 2026 wajib diisi (maksimal ${MAX_GRATITUDE} karakter).`,
        });
      }

      const hope2027 =
        typeof body.hope2027 === "string" ? body.hope2027.trim() : "";
      if (!hope2027 || hope2027.length > MAX_HOPE) {
        return res.status(400).json({
          error: `Harapan 2027 wajib diisi (maksimal ${MAX_HOPE} karakter).`,
        });
      }

      const verse = typeof body.verse === "string" ? body.verse.trim() : "";
      if (verse.length > MAX_VERSE) {
        return res
          .status(400)
          .json({ error: `Ayat maksimal ${MAX_VERSE} karakter.` });
      }

      const visibility =
        body.visibility === "private" ? "private" : "public";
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
