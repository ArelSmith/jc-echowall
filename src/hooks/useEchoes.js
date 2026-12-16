import { useEffect, useState } from "react";
import {
  collection,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
} from "firebase/firestore";
import { db } from "../lib/firebase";

export function usePublicEchoes(session = "ibadah-1", maxItems = 500) {
  const [echoes, setEchoes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let fallbackInterval = null;

    const fetchViaApi = async () => {
      try {
        const res = await fetch(
          `/api/echoes?session=${encodeURIComponent(session)}`,
        );
        if (res.ok) {
          const data = await res.json();
          setEchoes(data.echoes || []);
          setLoading(false);
        }
      } catch (err) {
        console.error("API fallback error:", err);
      }
    };

    const q = query(
      collection(db, "echoes"),
      where("visibility", "==", "public"),
      where("session", "==", session),
      orderBy("createdAt", "desc"),
      limit(maxItems),
    );

    const unsub = onSnapshot(
      q,
      (snapshot) => {
        if (fallbackInterval) {
          clearInterval(fallbackInterval);
          fallbackInterval = null;
        }
        const items = snapshot.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }));
        setEchoes(items);
        setLoading(false);
      },
      () => {
        fetchViaApi();
        if (!fallbackInterval) {
          fallbackInterval = setInterval(fetchViaApi, 5000);
        }
      },
    );

    return () => {
      unsub();
      if (fallbackInterval) clearInterval(fallbackInterval);
    };
  }, [session, maxItems]);

  return { echoes, loading };
}

export function useCreateEcho() {
  const [submitting, setSubmitting] = useState(false);

  const createEcho = async (payload) => {
    setSubmitting(true);
    try {
      const res = await fetch("/api/echoes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal menyimpan catatan.");
      }
      return data.id;
    } finally {
      setSubmitting(false);
    }
  };

  return { createEcho, submitting };
}

export function useEchoDetail(id) {
  const [note, setNote] = useState(null);
  const [loading, setLoading] = useState(Boolean(id));

  useEffect(() => {
    if (!id) return;

    let isMounted = true;

    fetch(`/api/echoes?id=${encodeURIComponent(id)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (isMounted) setNote(data);
      })
      .catch(() => {
        if (isMounted) setNote(null);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [id]);

  return { note, loading };
}
