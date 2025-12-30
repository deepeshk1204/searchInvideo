import express from "express";
import fs from "fs";
import { exec } from "child_process";
import { randomUUID } from "crypto";
import Database from "better-sqlite3";
import fetch from "node-fetch";

/* ======================================================
   APP
====================================================== */
const app = express();
app.use(express.json());
app.use(express.static("public"));

["uploads"].forEach(d => {
  if (!fs.existsSync(d)) fs.mkdirSync(d);
});

/* ======================================================
   SQLITE
====================================================== */
const db = new Database("app.db");

db.exec(`
  CREATE TABLE IF NOT EXISTS videos (
    id TEXT PRIMARY KEY,
    type TEXT,
    title TEXT,
    youtubeId TEXT,
    url TEXT,
    status TEXT,
    stage TEXT,
    description TEXT,
    summary TEXT,
    created_at INTEGER
  )
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS transcript_segments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    video_id TEXT,
    start REAL,
    end REAL,
    text TEXT
  )
`);

/* ======================================================
   HELPERS
====================================================== */
function execPromise(cmd) {
  return new Promise((resolve, reject) => {
    exec(cmd, { shell: "/bin/bash" }, (err, stdout, stderr) => {
      if (err) return reject(stderr || err);
      resolve(stdout);
    });
  });
}

function updateVideo(id, patch) {
  const keys = Object.keys(patch);
  if (!keys.length) return;

  const fields = keys.map(k => `${k} = ?`).join(", ");
  const values = keys.map(k => patch[k]);

  db.prepare(`UPDATE videos SET ${fields} WHERE id = ?`)
    .run(...values, id);
}

function cleanText(text) {
  return text
    .replace(/<\d+:\d+(\.\d+)?>/g, "")
    .replace(/<\/?c>/g, "")
    .replace(/\[[^\]]+\]/g, "")
    .replace(/[<>]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/* ======================================================
   TRANSCRIPT → SQLITE
====================================================== */
function saveTranscript(videoId, segments) {
  const insert = db.prepare(`
    INSERT INTO transcript_segments
    (video_id, start, end, text)
    VALUES (?, ?, ?, ?)
  `);

  const tx = db.transaction(() => {
    db.prepare(`
      DELETE FROM transcript_segments
      WHERE video_id = ?
    `).run(videoId);

    for (const s of segments) {
      insert.run(videoId, s.start, s.end, s.text);
    }
  });

  tx();
}

/* ======================================================
   CAPTIONS FIRST
====================================================== */
async function tryCaptionsFirst(videoId, url) {
  try {
    await execPromise(`
      yt-dlp --cookies-from-browser chrome \
        --no-playlist \
        --skip-download \
        --write-auto-subs \
        --write-subs \
        --sub-lang en \
        --sub-format vtt \
        -o "uploads/${videoId}" \
        "${url}"
    `);

    const vtt = fs.readdirSync("uploads")
      .find(f => f.startsWith(videoId) && f.endsWith(".vtt"));

    if (!vtt) return false;

    const raw = fs.readFileSync(`uploads/${vtt}`, "utf-8");
    fs.unlinkSync(`uploads/${vtt}`);

    const blocks = raw.split("\n\n").filter(b => b.includes("-->"));
    const segments = blocks.map(b => {
      const lines = b.split("\n");
      const [start, end] = lines[0]
        .split(" --> ")
        .map(t => {
          const [h, m, s] = t.split(":");
          return (+h * 3600) + (+m * 60) + parseFloat(s);
        });
      return {
        start,
        end,
        text: cleanText(lines.slice(1).join(" "))
      };
    }).filter(s => s.text);

    if (!segments.length) return false;

    saveTranscript(videoId, segments);
    return true;
  } catch {
    return false;
  }
}

/* ======================================================
   START YOUTUBE JOB
====================================================== */
app.post("/transcribe-youtube", (req, res) => {
  const { url } = req.body;
  if (!url) return res.status(400).send("Missing URL");

  const videoId = randomUUID();

  db.prepare(`
    INSERT INTO videos
    (id, type, title, url, status, stage, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    videoId,
    "youtube",
    "Fetching title…",
    url,
    "processing",
    "fetching_metadata",
    Date.now()
  );

  res.json({ videoId });
  runYoutubeJob(videoId, url);
});

/* ======================================================
   MAIN PIPELINE
====================================================== */
async function runYoutubeJob(videoId, url) {
  try {
    const meta = await execPromise(`
      yt-dlp --cookies-from-browser chrome \
        --no-playlist \
        --print title \
        --print id \
        --print description \
        "${url}"
    `);

    const [title, youtubeId, description] = meta.split("\n");

    updateVideo(videoId, {
      title,
      youtubeId,
      description: (description || "").slice(0, 800)
    });

    updateVideo(videoId, { stage: "checking_captions" });
    const usedCaptions = await tryCaptionsFirst(videoId, url);

    if (!usedCaptions) {
      updateVideo(videoId, { stage: "downloading_audio" });

      await execPromise(`
        yt-dlp --cookies-from-browser chrome \
          --no-playlist \
          -f bestaudio \
          --extract-audio \
          --audio-format wav \
          --paths uploads \
          -o "${videoId}.%(ext)s" \
          "${url}"
      `);

      updateVideo(videoId, { stage: "transcribing" });

      await execPromise(`
        venv/bin/python -m whisperx "uploads/${videoId}.wav" \
          --model small \
          --compute_type int8 \
          --vad_method silero \
          --output_dir uploads \
          --output_format json
      `);

      const json = JSON.parse(fs.readFileSync(`uploads/${videoId}.json`));
      const segments = json.segments.map(s => ({
        start: s.start,
        end: s.end,
        text: cleanText(s.text)
      }));

      saveTranscript(videoId, segments);
      fs.unlinkSync(`uploads/${videoId}.wav`);
      fs.unlinkSync(`uploads/${videoId}.json`);
    }

    updateVideo(videoId, { status: "ready", stage: "ready" });
    console.log("✅ Ready:", title);

  } catch (e) {
    console.error("❌ Job failed:", e);
    updateVideo(videoId, { status: "error", stage: "error" });
  }
}

/* ======================================================
   ASK (OLLAMA)
====================================================== */
app.post("/ask", async (req, res) => {
  const { videoId, question } = req.body;
  if (!videoId || !question) {
    return res.json({ answer: "Missing input." });
  }

  const rows = db.prepare(`
    SELECT text FROM transcript_segments
    WHERE video_id = ?
    ORDER BY start
  `).all(videoId);

  if (!rows.length) {
    return res.json({ answer: "Transcript not ready yet." });
  }

  const context = rows.map(r => r.text).join(" ").slice(0, 4000);

  const prompt = `
You are answering questions about a video.

Rules:
- Use ONLY the transcript
- If not present, say "I don't know"
- Be concise

Transcript:
${context}

Question:
${question}
`;

  try {
    const ollamaRes = await fetch("http://127.0.0.1:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "llama3.2:latest",
        prompt,
        stream: false
      })
    });

    const data = await ollamaRes.json();
    res.json({ answer: data.response?.trim() || "I don't know." });

  } catch (e) {
    console.error(e);
    res.json({ answer: "Failed to query Ollama." });
  }
});

/* ======================================================
   LIST VIDEOS
====================================================== */
app.get("/api/videos", (req, res) => {
  const rows = db.prepare(`
    SELECT * FROM videos
    ORDER BY created_at DESC
  `).all();
  res.json(rows);
});

/* ======================================================
   SEARCH — SQLITE ONLY (CORRECT)
====================================================== */
app.get("/search", (req, res) => {
  const { q, videoId } = req.query;
  if (!q || !videoId) return res.json([]);

  const rows = db.prepare(`
    SELECT start, end, text
    FROM transcript_segments
    WHERE video_id = ?
      AND text LIKE ?
    ORDER BY start
    LIMIT 20
  `).all(videoId, `%${q}%`);

  res.json(rows);
});

/* ====================================================== */
app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
