import { initializeApp, getApps, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

export const DOC_ID_REGEX = /^[a-zA-Z0-9_-]+$/;
export const VALID_SESSIONS = new Set(["ibadah-1", "ibadah-2"]);

export function getAdminDb() {
  if (!getApps().length) {
    const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
    if (!raw) {
      throw new Error(
        "FIREBASE_SERVICE_ACCOUNT environment variable is missing",
      );
    }

    const serviceAccount = JSON.parse(raw);
    if (typeof serviceAccount.private_key === "string") {
      serviceAccount.private_key = serviceAccount.private_key.replace(
        /\\n/g,
        "\n",
      );
    }

    initializeApp({
      credential: cert(serviceAccount),
    });
  }

  return getFirestore();
}

const SESSION_CACHE_TTL_MS = 5 * 1000;
let cachedSession = { value: "ibadah-1", expiresAt: 0 };

export function setCachedActiveSession(session) {
  if (VALID_SESSIONS.has(session)) {
    cachedSession = {
      value: session,
      expiresAt: Date.now() + SESSION_CACHE_TTL_MS,
    };
  }
}

export async function getActiveSession(db, { bypassCache = false } = {}) {
  if (!bypassCache && Date.now() < cachedSession.expiresAt) {
    return cachedSession.value;
  }

  try {
    const snap = await db.collection("settings").doc("wall").get();
    const session = snap.exists ? snap.data()?.activeSession : null;
    const valid = VALID_SESSIONS.has(session) ? session : "ibadah-1";
    cachedSession = {
      value: valid,
      expiresAt: Date.now() + SESSION_CACHE_TTL_MS,
    };
    return valid;
  } catch {
    return cachedSession.value;
  }
}

export function getClientIp(req) {
  const forwarded = req.headers?.["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.trim()) {
    return forwarded.split(",")[0].trim();
  }
  const realIp = req.headers?.["x-real-ip"];
  if (typeof realIp === "string" && realIp.trim()) {
    return realIp.trim();
  }
  return req.socket?.remoteAddress || "unknown";
}

export function createRateLimiter({ windowMs, max }) {
  const buckets = new Map();
  const MAX_BUCKETS = 2000;

  const prune = (now) => {
    for (const [key, entry] of buckets) {
      if (now >= entry.resetAt) {
        buckets.delete(key);
      }
    }
    if (buckets.size > MAX_BUCKETS) {
      const oldestKey = buckets.keys().next().value;
      buckets.delete(oldestKey);
    }
  };

  return {
    check(key) {
      const now = Date.now();
      const entry = buckets.get(key);
      if (!entry || now >= entry.resetAt) {
        return { allowed: true, retryAfterSec: 0 };
      }
      if (entry.count >= max) {
        return {
          allowed: false,
          retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
        };
      }
      return { allowed: true, retryAfterSec: 0 };
    },
    hit(key) {
      const now = Date.now();
      if (buckets.size > MAX_BUCKETS / 2) {
        prune(now);
      }
      const entry = buckets.get(key);
      if (!entry || now >= entry.resetAt) {
        const next = { count: 1, resetAt: now + windowMs };
        buckets.set(key, next);
        return {
          allowed: true,
          retryAfterSec: 0,
        };
      }
      entry.count += 1;
      if (entry.count > max) {
        return {
          allowed: false,
          retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
        };
      }
      return { allowed: true, retryAfterSec: 0 };
    },
    reset(key) {
      buckets.delete(key);
    },
  };
}
