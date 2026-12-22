import process from "node:process";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import echoesHandler from "./api/echoes.js";
import adminHandler from "./api/admin.js";

const MAX_BODY_BYTES = 64 * 1024;

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let rawBody = "";
    let byteLength = 0;
    let aborted = false;

    req.on("data", (chunk) => {
      if (aborted) return;
      byteLength += chunk.length;
      if (byteLength > MAX_BODY_BYTES) {
        aborted = true;
        const err = new Error("Payload too large");
        err.statusCode = 413;
        req.destroy();
        reject(err);
        return;
      }
      rawBody += chunk;
    });
    req.on("end", () => {
      if (aborted) return;
      if (!rawBody) return resolve({});
      try {
        resolve(JSON.parse(rawBody));
      } catch (err) {
        reject(err);
      }
    });
    req.on("error", (err) => {
      if (!aborted) reject(err);
    });
  });
}

function wrapApiHandler(handler) {
  return async (req, res) => {
    const urlObj = new URL(req.url, "http://localhost");
    req.query = Object.fromEntries(urlObj.searchParams.entries());

    if (req.method === "POST" || req.method === "PATCH" || req.method === "PUT") {
      try {
        req.body = await readJsonBody(req);
      } catch (err) {
        const isTooLarge = err?.statusCode === 413;
        res.statusCode = isTooLarge ? 413 : 400;
        res.setHeader("Content-Type", "application/json");
        return res.end(
          JSON.stringify({
            error: isTooLarge ? "Payload too large" : "Invalid JSON body",
          }),
        );
      }
    } else {
      req.body = {};
    }

    res.status = (code) => {
      res.statusCode = code;
      return res;
    };
    res.json = (payload) => {
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify(payload));
      return res;
    };

    try {
      await handler(req, res);
    } catch (err) {
      console.error("Local API middleware error:", err);
      if (!res.writableEnded) {
        res.statusCode = 500;
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify({ error: "Terjadi kesalahan pada server." }));
      }
    }
  };
}

function localEchoesApiPlugin(env) {
  return {
    name: "local-echoes-api",
    configureServer(server) {
      for (const key of [
        "FIREBASE_SERVICE_ACCOUNT",
        "ADMIN_PASSWORD_HASH",
        "ADMIN_PASSWORD",
        "ADMIN_SESSION_SECRET",
      ]) {
        if (env[key] && !process.env[key]) {
          process.env[key] = env[key];
        }
      }

      server.middlewares.use("/api/echoes", wrapApiHandler(echoesHandler));
      server.middlewares.use("/api/admin", wrapApiHandler(adminHandler));
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  return {
    plugins: [react(), tailwindcss(), localEchoesApiPlugin(env)],
  };
});
