import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { FieldPath } from "firebase-admin/firestore";
import {
  DOC_ID_REGEX,
  VALID_SESSIONS,
  createRateLimiter,
  getActiveSession,
  getAdminDb,
  getClientIp,
  setCachedActiveSession,
} from "./_firebaseAdmin.js";

const COOKIE_NAME = "jc_admin_session";
const TOKEN_TTL_SEC = 12 * 60 * 60;
const TOKEN_TTL_MS = TOKEN_TTL_SEC * 1000;
const DELETE_BATCH_SIZE = 450;

const loginFailLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
});

function getSigningSecret() {
  const seed =
    process.env.ADMIN_SESSION_SECRET ||
    process.env.ADMIN_PASSWORD_HASH ||
    process.env.ADMIN_PASSWORD;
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

async function verifyAdminPassword(password) {
  if (!password || typeof password !== "string") return false;

  const hash = process.env.ADMIN_PASSWORD_HASH;
  if (hash) {
    return bcrypt.compare(password, hash);
  }

  const plain = process.env.ADMIN_PASSWORD;
  if (plain) {
    const a = crypto.createHash("sha256").update(password).digest();
    const b = crypto.createHash("sha256").update(plain).digest();
    return crypto.timingSafeEqual(a, b);
  }

  return false;
}

function parseCookieHeader(cookieHeader) {
  const cookies = {};
  if (typeof cookieHeader !== "string" || !cookieHeader) return cookies;
  for (const part of cookieHeader.split(";")) {
    const eqIdx = part.indexOf("=");
    if (eqIdx === -1) continue;
    const key = part.slice(0, eqIdx).trim();
    const val = part.slice(eqIdx + 1).trim();
    try {
      cookies[key] = decodeURIComponent(val);
    } catch {
      cookies[key] = val;
    }
  }
  return cookies;
}

function isSecureRequest(req) {
  const proto = req.headers?.["x-forwarded-proto"];
  if (typeof proto === "string") {
    return proto.split(",")[0].trim() === "https";
  }
  return Boolean(req.socket?.encrypted) || process.env.VERCEL === "1";
}

function buildCookieString(value, maxAge, secure) {
  const parts = [
    `${COOKIE_NAME}=${encodeURIComponent(value)}`,
    "HttpOnly",
    "Path=/api/admin",
    "SameSite=Strict",
    `Max-Age=${maxAge}`,
  ];
  if (secure) parts.push("Secure");
  return parts.join("; ");
}

function isAuthorized(req) {
  const cookies = parseCookieHeader(req.headers?.cookie);
  if (verifyAdminToken(cookies[COOKIE_NAME])) {
    return true;
  }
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
  res.setHeader("Cache-Control", "no-store");

  if (req.method === "POST") {
    const body =
      req.body && typeof req.body === "object" && !Array.isArray(req.body)
        ? req.body
        : {};

    if (body.action === "logout") {
      res.setHeader(
        "Set-Cookie",
        buildCookieString("", 0, isSecureRequest(req)),
      );
      return res.status(200).json({ ok: true });
    }

    if (body.action === "login") {
      if (!process.env.ADMIN_PASSWORD_HASH && !process.env.ADMIN_PASSWORD) {
        console.error("Admin auth env var is not configured.");
        return res
          .status(500)
          .json({ error: "Konfigurasi admin server belum lengkap." });
      }

      const clientIp = getClientIp(req);
      const checkResult = loginFailLimiter.check(clientIp);
      if (!checkResult.allowed) {
        res.setHeader("Retry-After", String(checkResult.retryAfterSec));
        return res.status(429).json({
          error:
            "Terlalu banyak percobaan login gagal. Coba lagi beberapa menit lagi.",
        });
      }

      const isValid = await verifyAdminPassword(body.password);
      if (!isValid) {
        loginFailLimiter.hit(clientIp);
        return res.status(401).json({ error: "Password salah." });
      }

      loginFailLimiter.reset(clientIp);
      const token = createAdminToken();
      if (!token) {
        return res
          .status(500)
          .json({ error: "Gagal membuat sesi admin." });
      }

      res.setHeader(
        "Set-Cookie",
        buildCookieString(token, TOKEN_TTL_SEC, isSecureRequest(req)),
      );
      return res.status(200).json({ ok: true });
    }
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
        getActiveSession(db, { bypassCache: true }),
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
      const body =
        req.body && typeof req.body === "object" && !Array.isArray(req.body)
          ? req.body
          : {};
      const { type } = body;

      if (type === "session") {
        if (!VALID_SESSIONS.has(body.activeSession)) {
          return res.status(400).json({ error: "Sesi ibadah tidak valid." });
        }
        const nextSession = body.activeSession;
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
        setCachedActiveSession(nextSession);
        return res.status(200).json({ activeSession: nextSession });
      }

      if (type === "note") {
        const { id, session, visibility } = body;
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
        let lastId = null;
        let deletedCount = 0;

        while (true) {
          let q = db
            .collection("echoes")
            .select("session")
            .orderBy(FieldPath.documentId())
            .limit(500);

          if (lastId) {
            q = q.startAfter(lastId);
          }

          const snapshot = await q.get();
          if (snapshot.empty) break;

          const matchingDocs = snapshot.docs.filter((doc) => {
            const docSession =
              doc.data()?.session === "ibadah-2" ? "ibadah-2" : "ibadah-1";
            return docSession === session;
          });

          for (let i = 0; i < matchingDocs.length; i += DELETE_BATCH_SIZE) {
            const batch = db.batch();
            const slice = matchingDocs.slice(i, i + DELETE_BATCH_SIZE);
            for (const doc of slice) {
              batch.delete(doc.ref);
            }
            await batch.commit();
            deletedCount += slice.length;
          }

          if (snapshot.size < 500) break;
          lastId = snapshot.docs[snapshot.docs.length - 1].id;
        }

        return res.status(200).json({ ok: true, session, deletedCount });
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
