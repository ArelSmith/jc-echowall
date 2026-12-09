import { useEffect, useState } from "react";
import {
  collection,
  addDoc,
  doc,
  getDoc,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../lib/firebase";

export function useCreateEcho() {
  const [submitting, setSubmitting] = useState(false);

  const createEcho = async (payload) => {
    setSubmitting(true);
    try {
      const docRef = await addDoc(collection(db, "echoes"), {
        ...payload,
        createdAt: serverTimestamp(),
      });
      return docRef.id;
    } finally {
      setSubmitting(false);
    }
  };

  return { createEcho, submitting };
}

export function usePublicEchoes(maxItems = 100) {
  const [echoes, setEchoes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, "echoes"),
      where("visibility", "==", "public"),
      orderBy("createdAt", "desc"),
      limit(maxItems),
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const items = snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        }));
        setEchoes(items);
        setLoading(false);
      },
      (error) => {
        console.error("Firestore wall error: ", error);
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, [maxItems]);

  return { echoes, loading };
}

export function useEchoDetail(id) {
  const [note, setNote] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;

    async function fetchNote() {
      try {
        const snap = await getDoc(doc(db, "echoes", id));
        if (snap.exists()) {
          setNote({ id: snap.id, ...snap.data() });
        }
      } catch (err) {
        console.error("Failed to fetch echo detail: ", err);
      } finally {
        setLoading(false);
      }
    }

    fetchNote();
  }, [id]);

  return { note, loading };
}
