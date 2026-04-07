import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import fs from "node:fs/promises";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

const PORT = Number.parseInt(process.env.PORT ?? "5173", 10);
const VIDEO_DIR = path.resolve(__dirname, "mp4");
const PUBLIC_DIR = path.resolve(__dirname, "public");

app.disable("x-powered-by");

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.get("/api/videos", async (_req, res) => {
  try {
    const entries = await fs.readdir(VIDEO_DIR, { withFileTypes: true });
    const files = entries
      .filter((e) => e.isFile())
      .map((e) => e.name)
      .filter((name) => name.toLowerCase().endsWith(".mp4"));

    const enriched = await Promise.all(
      files.map(async (name) => {
        const fullPath = path.join(VIDEO_DIR, name);
        const st = await fs.stat(fullPath);
        return {
          name,
          url: `/videos/${encodeURIComponent(name)}`,
          size: st.size,
          mtimeMs: st.mtimeMs
        };
      })
    );

    enriched.sort((a, b) => a.name.localeCompare(b.name, "ja"));
    res.json({ videos: enriched });
  } catch (err) {
    res.status(500).json({
      error: "Failed to list videos",
      detail: err instanceof Error ? err.message : String(err)
    });
  }
});

app.use(
  "/videos",
  express.static(VIDEO_DIR, {
    index: false,
    fallthrough: false,
    setHeaders(res) {
      res.setHeader("Cross-Origin-Resource-Policy", "same-origin");
    }
  })
);

app.use(
  "/",
  express.static(PUBLIC_DIR, {
    index: "index.html",
    extensions: ["html"]
  })
);

app.listen(PORT, "127.0.0.1", () => {
  // eslint-disable-next-line no-console
  console.log(`Video browser running: http://127.0.0.1:${PORT}`);
  // eslint-disable-next-line no-console
  console.log(`Serving mp4 from: ${VIDEO_DIR}`);
});

