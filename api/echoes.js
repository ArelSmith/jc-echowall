export default async function handler(req, res) {
  const projectId = process.env.VITE_FIREBASE_PROJECT_ID;
  const apiKey = process.env.VITE_FIREBASE_API_KEY;
  const baseUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/echoes?key=${apiKey}`;

  if (req.method === "POST") {
    try {
      const {
        senderName,
        visibility,
        gratitude2026,
        hope2027,
        theme,
        sticker,
        verse,
      } = req.body;

      const firestorePayload = {
        fields: {
          senderName: { stringValue: String(senderName || "JC Youth") },
          visibility: {
            stringValue: visibility === "private" ? "private" : "public",
          },
          gratitude2026: { stringValue: String(gratitude2026 || "") },
          hope2027: { stringValue: String(hope2027 || "") },
          theme: { stringValue: String(theme || "butter") },
          sticker: { stringValue: String(sticker || "✨") },
          verse: { stringValue: String(verse || "") },
          createdAt: { timestampValue: new Date().toISOString() },
        },
      };

      const response = await fetch(baseUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(firestorePayload),
      });

      const data = await response.json();
      if (!response.ok) {
        return res
          .status(response.status)
          .json({ error: data.error?.message || "Firestore error" });
      }

      const docId = data.name.split("/").pop();
      return res.status(200).json({ id: docId });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  if (req.method === "GET") {
    try {
      const { id } = req.query;
      if (id) {
        const docUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/echoes/${id}?key=${apiKey}`;
        const response = await fetch(docUrl);
        if (!response.ok) return res.status(404).json({ error: "Not found" });
        const doc = await response.json();
        return res.status(200).json({
          id,
          senderName: doc.fields.senderName?.stringValue || "",
          visibility: doc.fields.visibility?.stringValue || "public",
          gratitude2026: doc.fields.gratitude2026?.stringValue || "",
          hope2027: doc.fields.hope2027?.stringValue || "",
          theme: doc.fields.theme?.stringValue || "butter",
          sticker: doc.fields.sticker?.stringValue || "✨",
          verse: doc.fields.verse?.stringValue || "",
        });
      }

      const queryUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents:runQuery?key=${apiKey}`;
      const response = await fetch(queryUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          structuredQuery: {
            from: [{ collectionId: "echoes" }],
            where: {
              fieldFilter: {
                field: { fieldPath: "visibility" },
                op: "EQUAL",
                value: { stringValue: "public" },
              },
            },
            orderBy: [
              { field: { fieldPath: "createdAt" }, direction: "DESCENDING" },
            ],
            limit: 500,
          },
        }),
      });

      const rows = await response.json();
      const echoes = rows
        .filter((r) => r.document)
        .map((r) => {
          const f = r.document.fields;
          return {
            id: r.document.name.split("/").pop(),
            senderName: f.senderName?.stringValue || "",
            visibility: f.visibility?.stringValue || "public",
            gratitude2026: f.gratitude2026?.stringValue || "",
            hope2027: f.hope2027?.stringValue || "",
            theme: f.theme?.stringValue || "butter",
            sticker: f.sticker?.stringValue || "✨",
            verse: f.verse?.stringValue || "",
          };
        });

      return res.status(200).json({ echoes });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  return res.status(405).json({ error: "Method not allowed" });
}
