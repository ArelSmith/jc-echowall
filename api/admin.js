import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import {
  DOC_ID_REGEX,
  VALID_SESSIONS,
  getActiveSession,
  getAdminDb,
} from "./_firebaseAdmin.js";

const TOKEN_TTL_MS = 12 * 60 * 60 * 1000;

function getSigningSecret() {
  const seed = process.env.ADMIN_PASSWORD_HASH || process.env.ADMIN_PASSWORD;
  if (!seed) return null;
  return crypto
    .createHash("sha256")
    .update(`jc-echowall-admin:${seed}`)
    .digest();
}

function createAdminToken() {
  const secret = getSigningSecret();
  if (!secret) return null;
  const payload = Buffer.from(
    JSON.stringify({ exp: Date.now() + TOKEN_TTL_MS }),
  ).toString("base64url");
  const sig = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

function verifyAdminToken(token) {
  if (!token || typeof token !== "string") return false;
  const secret = getSigningSecret();
  if (!secret) return false;

  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;

  const expectedSig = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (
    sigBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(sigBuf, expectedBuf)
  ) {
    return false;
  }

  try {
    const decoded = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8"),
    );
    return typeof decoded.exp === "number" && Date.now() < decoded.exp;
  } catch {
    return false;
  }
}

function verifyAdminPassword(password) {
  if (!password || typeof password !== "string") return false;

  const hash = process.env.ADMIN_PASSWORD_HASH;
  if (hash) {
    return bcrypt.compareSync(password, hash);
  }

  const plain = process.env.ADMIN_PASSWORD;
  if (plain) {
    const a = crypto.createHash("sha256").update(password).digest();
    const b = crypto.createHash("sha256").update(plain).digest();
    return crypto.timingSafeEqual(a, b);
  }

  return false;
}

function isAuthorized(req) {
  const authHeader = req.headers?.authorization;
  if (typeof authHeader === "string" && authHeader.startsWith("Bearer ")) {
    const token = authHeader.slice(7).trim();
    if (verifyAdminToken(token)) return true;
  }

  const headerPassword = req.headers?.["x-admin-password"];
  if (verifyAdminPassword(headerPassword)) return true;

  return false;
}

function serializeCreatedAt(value) {
  if (!value) return "";
  if (typeof value.toDate === "function") {
    return value.toDate().toISOString();
  }
  if (value instanceof Date) {
    return value.toISOString();
  }
  if (typeof value === "string") {
    return value;
  }
  return "";
}

export default async function handler(req, res) {
  if (req.method === "POST" && req.body?.action === "login") {
    if (!process.env.ADMIN_PASSWORD_HASH && !process.env.ADMIN_PASSWORD) {
      console.error("Admin auth env var is not configured.");
      return res
        .status(500)
          .json({ error: "Konfigurasi admin server belum lengkap." });
    }
    const isValid = verifyAdminPassword(req.body?.password);
    if (!isValid) {
      return res.status(401).json({ error: "Password salah." });
    }
    const token = createAdminToken();
    return res.status(200).json({ ok: true, token });
  }

  if (!isAuthorized(req)) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  let db;
  try {
    db = getAdminDb();
  } catch (err) {
    console.error("Firebase Admin init error:", err);
    return res.status(500).json({ error: "Terjadi kesalahan pada server." });
  }

  if (req.method === "GET") {
    try {
      const [activeSession, snapshot] = await Promise.all([
        getActiveSession(db),
        db
          .collection("echoes")
          .orderBy("createdAt", "desc")
          .limit(500)
          .get(),
      ]);

      const echoes = snapshot.docs.map((doc) => {
        const data = doc.data() || {};
        return {
          id: doc.id,
          senderName: typeof data.senderName === "string" ? data.senderName : "",
          session: VALID_SESSIONS.has(data.session) ? data.session : "ibadah-1",
          visibility: data.visibility === "private" ? "private" : "public",
          gratitude2026:
            typeof data.gratitude2026 === "string" ? data.gratitude2026 : "",
          hope2027: typeof data.hope2027 === "string" ? data.hope2027 : "",
          theme: typeof data.theme === "string" ? data.theme : "butter",
          sticker: typeof data.sticker === "string" ? data.sticker : "✨",
          verse: typeof data.verse === "string" ? data.verse : "",
          createdAt: serializeCreatedAt(data.createdAt),
        };
      });

      return res.status(200).json({ activeSession, echoes });
    } catch (err) {
      console.error("GET /api/admin error:", err);
      return res.status(500).json({ error: "Terjadi kesalahan pada server." });
    }
  }

  if (req.method === "PATCH") {
    try {
      const { type } = req.body || {};

      if (type === "session") {
        const nextSession =
          req.body.activeSession === "ibadah-2" ? "ibadah-2" : "ibadah-1";
        await db
          .collection("settings")
          .doc("wall")
          .set(
            {
              activeSession: nextSession,
              updatedAt: new Date(),
            },
            { merge: true },
          );
        return res.status(200).json({ activeSession: nextSession });
      }

      if (type === "note") {
        const { id, session, visibility } = req.body || {};
        if (typeof id !== "string" || !DOC_ID_REGEX.test(id)) {
          return res.status(400).json({ error: "Note ID tidak valid." });
        }

        const updates = {};
        if (VALID_SESSIONS.has(session)) {
          updates.session = session;
        }
        if (visibility === "public" || visibility === "private") {
          updates.visibility = visibility;
        }

        if (Object.keys(updates).length === 0) {
          return res
            .status(400)
            .json({ error: "Tidak ada field yang diubah." });
        }

        await db.collection("echoes").doc(id).update(updates);

        return res.status(200).json({
          ok: true,
          id,
          ...updates,
        });
      }

      return res.status(400).json({ error: "Invalid update type" });
    } catch (err) {
      console.error("PATCH /api/admin error:", err);
      return res.status(500).json({ error: "Terjadi kesalahan pada server." });
    }
  }

  if (req.method === "DELETE") {
    try {
      const { id, session } = req.query || {};

      if (VALID_SESSIONS.has(session)) {
        const snapshot = await db.collection("echoes").limit(500).get();
        const matchingDocs = snapshot.docs.filter((doc) => {
          const docSession =
            doc.data()?.session === "ibadah-2" ? "ibadah-2" : "ibadah-1";
          return docSession === session;
        });

        if (matchingDocs.length === 0) {
          return res.status(200).json({ ok: true, session, deletedCount: 0 });
        }

        const batch = db.batch();
        for (const doc of matchingDocs) {
          batch.delete(doc.ref);
        }
        await batch.commit();

        return res
          .status(200)
          .json({ ok: true, session, deletedCount: matchingDocs.length });
      }

      if (typeof id !== "string" || !DOC_ID_REGEX.test(id)) {
        return res
          .status(400)
          .json({ error: "Note ID atau session tidak valid." });
      }

      await db.collection("echoes").doc(id).delete();
      return res.status(200).json({ ok: true, id });
    } catch (err) {
      console.error("DELETE /api/admin error:", err);
      return res.status(500).json({ error: "Terjadi kesalahan pada server." });
    }
  }

  return res.status(405).json({ error: "Method not allowed" });
}
