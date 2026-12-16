import { initializeApp, getApps, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

export const DOC_ID_REGEX = /^[a-zA-Z0-9_-]+$/;
export const VALID_SESSIONS = new Set(["ibadah-1", "ibadah-2"]);

export function getAdminDb() {
  if (!getApps().length) {
    const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
    if (!raw) {
      throw new Error("FIREBASE_SERVICE_ACCOUNT environment variable is missing");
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

export async function getActiveSession(db) {
  try {
    const snap = await db.collection("settings").doc("wall").get();
    if (!snap.exists) return "ibadah-1";
    const session = snap.data()?.activeSession;
    return VALID_SESSIONS.has(session) ? session : "ibadah-1";
  } catch {
    return "ibadah-1";
  }
}
