import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

function localEchoesApiPlugin(env) {
  return {
    name: "local-echoes-api",
    configureServer(server) {
      server.middlewares.use("/api/echoes", async (req, res) => {
        const projectId = env.VITE_FIREBASE_PROJECT_ID;
        const apiKey = env.VITE_FIREBASE_API_KEY;
        const baseUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/echoes?key=${apiKey}`;

        res.setHeader("Content-Type", "application/json");

        if (req.method === "POST") {
          let rawBody = "";
          req.on("data", (chunk) => (rawBody += chunk));
          req.on("end", async () => {
            try {
              const body = JSON.parse(rawBody || "{}");
              const firestorePayload = {
                fields: {
                  senderName: {
                    stringValue: String(body.senderName || "JC Youth"),
                  },
                  visibility: {
                    stringValue:
                      body.visibility === "private" ? "private" : "public",
                  },
                  gratitude2026: {
                    stringValue: String(body.gratitude2026 || ""),
                  },
                  hope2027: { stringValue: String(body.hope2027 || "") },
                  theme: { stringValue: String(body.theme || "butter") },
                  sticker: { stringValue: String(body.sticker || "✨") },
                  verse: { stringValue: String(body.verse || "") },
                  createdAt: { timestampValue: new Date().toISOString() },
                },
              };

              const fbRes = await fetch(baseUrl, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(firestorePayload),
              });
              const data = await fbRes.json();

              if (!fbRes.ok) {
                res.statusCode = fbRes.status;
                return res.end(
                  JSON.stringify({
                    error: data.error?.message || "Firestore error",
                  }),
                );
              }

              const docId = data.name.split("/").pop();
              return res.end(JSON.stringify({ id: docId }));
            } catch (err) {
              res.statusCode = 500;
              return res.end(JSON.stringify({ error: err.message }));
            }
          });
          return;
        }

        if (req.method === "GET") {
          try {
            const urlObj = new URL(req.url, "http://localhost");
            const id = urlObj.searchParams.get("id");

            if (id) {
              const docUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/echoes/${id}?key=${apiKey}`;
              const fbRes = await fetch(docUrl);
              if (!fbRes.ok) {
                res.statusCode = 404;
                return res.end(JSON.stringify({ error: "Not found" }));
              }
              const doc = await fbRes.json();
              return res.end(
                JSON.stringify({
                  id,
                  senderName: doc.fields.senderName?.stringValue || "",
                  visibility: doc.fields.visibility?.stringValue || "public",
                  gratitude2026: doc.fields.gratitude2026?.stringValue || "",
                  hope2027: doc.fields.hope2027?.stringValue || "",
                  theme: doc.fields.theme?.stringValue || "butter",
                  sticker: doc.fields.sticker?.stringValue || "✨",
                  verse: doc.fields.verse?.stringValue || "",
                }),
              );
            }

            const queryUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents:runQuery?key=${apiKey}`;
            const fbRes = await fetch(queryUrl, {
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
                    {
                      field: { fieldPath: "createdAt" },
                      direction: "DESCENDING",
                    },
                  ],
                  limit: 500,
                },
              }),
            });

            const rows = await fbRes.json();
            const echoes = Array.isArray(rows)
              ? rows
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
                  })
              : [];

            return res.end(JSON.stringify({ echoes }));
          } catch (err) {
            res.statusCode = 500;
            return res.end(JSON.stringify({ error: err.message }));
          }
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  return {
    plugins: [react(), tailwindcss(), localEchoesApiPlugin(env)],
  };
});
