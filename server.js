import express from "express";
import fs from "fs";
import { exec } from "child_process";
import { randomUUID } from "crypto";
import Database from "better-sqlite3";
import fetch from "node-fetch";
import multer from "multer";

/* ======================================================
   APP
====================================================== */
const app = express();
app.use(express.json());
app.use(express.static("public"));
app.use("/uploads", express.static("uploads"));

["uploads", "uploads/videos", "uploads/audio"].forEach(d => {
  if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true });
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
    filePath TEXT,
    status TEXT,
    stage TEXT,
    summary TEXT,
    created_at INTEGER
  )
`);

// Add filePath column if it doesn't exist (for existing databases)
try {
  db.exec(`ALTER TABLE videos ADD COLUMN filePath TEXT`);
} catch (e) {
  // Column already exists, ignore error
}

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
  db.prepare(`UPDATE videos SET ${fields} WHERE id = ?`)
    .run(...keys.map(k => patch[k]), id);
}

function cleanText(text) {
  return text
    .replace(/<\d+:\d+(\.\d+)?>/g, "")
    .replace(/<\/?c>/g, "")
    .replace(/\[[^\]]+\]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function saveTranscript(videoId, segments) {
  const insert = db.prepare(`
    INSERT INTO transcript_segments (video_id, start, end, text)
    VALUES (?, ?, ?, ?)
  `);

  const tx = db.transaction(() => {
    db.prepare(`DELETE FROM transcript_segments WHERE video_id = ?`)
      .run(videoId);
    for (const s of segments) {
      insert.run(videoId, s.start, s.end, s.text);
    }
  });

  tx();
}

/* ======================================================
   CAPTIONS FIRST (YOUTUBE)
====================================================== */
async function tryCaptionsFirst(videoId, url) {
  try {
    await execPromise(`
      yt-dlp --no-playlist --skip-download \
      --write-auto-subs --write-subs --sub-lang en \
      --sub-format vtt -o "uploads/${videoId}" "${url}"
    `);

    const vtt = fs.readdirSync("uploads")
      .find(f => f.startsWith(videoId) && f.endsWith(".vtt"));
    if (!vtt) return false;

    const raw = fs.readFileSync(`uploads/${vtt}`, "utf8");
    fs.unlinkSync(`uploads/${vtt}`);

    const blocks = raw.split("\n\n").filter(b => b.includes("-->"));
    const segments = blocks.map(b => {
      const lines = b.split("\n");
      const [start, end] = lines[0].split(" --> ").map(t => {
        const [h, m, s] = t.split(":");
        return +h * 3600 + +m * 60 + parseFloat(s);
      });
      return { start, end, text: cleanText(lines.slice(1).join(" ")) };
    }).filter(s => s.text);

    if (!segments.length) return false;
    saveTranscript(videoId, segments);
    return true;
  } catch {
    return false;
  }
}

/* ======================================================
   YOUTUBE TRANSCRIBE
====================================================== */
app.post("/transcribe-youtube", async (req, res) => {
  const { url } = req.body;
  if (!url) return res.status(400).json({ error: "Missing URL" });

  const id = randomUUID();
  db.prepare(`
    INSERT INTO videos (id,type,title,url,status,stage,created_at)
    VALUES (?,?,?,?,?,?,?)
  `).run(id, "youtube", "Fetching title…", url, "processing", "metadata", Date.now());

  res.json({ videoId: id });
  runYoutubeJob(id, url);
});

async function runYoutubeJob(id, url) {
  try {
    // Extract YouTube ID from URL
    const youtubeIdMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&?\/]+)/);
    const youtubeId = youtubeIdMatch ? youtubeIdMatch[1] : null;

    const meta = await execPromise(`yt-dlp --print title "${url}"`);
    updateVideo(id, { title: meta.trim(), youtubeId, stage: "checking_captions" });

    const usedCaptions = await tryCaptionsFirst(id, url);
    if (!usedCaptions) {
      updateVideo(id, { stage: "downloading_audio" });
      await execPromise(`
        yt-dlp -f bestaudio --extract-audio --audio-format wav \
        -o "uploads/audio/${id}.wav" "${url}"
      `);

      updateVideo(id, { stage: "transcribing" });
      await execPromise(`
        venv/bin/python -m whisperx "uploads/audio/${id}.wav" \
        --model small --compute_type int8 \
        --vad_method silero --output_dir uploads --output_format json
      `);

      const json = JSON.parse(fs.readFileSync(`uploads/${id}.json`));
      saveTranscript(id, json.segments.map(s => ({
        start: s.start, end: s.end, text: cleanText(s.text)
      })));

      fs.unlinkSync(`uploads/audio/${id}.wav`);
      fs.unlinkSync(`uploads/${id}.json`);
    }

    updateVideo(id, { status: "ready", stage: "ready" });
  } catch (e) {
    console.error(e);
    updateVideo(id, { status: "error", stage: "error" });
  }
}

/* ======================================================
   UPLOAD TRANSCRIBE
====================================================== */
const upload = multer({ dest: "uploads/videos" });

app.post("/transcribe-upload", upload.single("video"), async (req, res) => {
  const id = randomUUID();
  db.prepare(`
    INSERT INTO videos (id,type,title,status,stage,created_at)
    VALUES (?,?,?,?,?,?)
  `).run(id, "upload", req.file.originalname, "processing", "extracting_audio", Date.now());

  res.json({ videoId: id });
  runUploadJob(id, req.file.path, req.file.originalname);
});

async function runUploadJob(id, originalPath, originalFilename) {
  try {
    // Get extension from original filename
    const ext = originalFilename.split('.').pop() || 'mp4';
    const videoPath = `uploads/videos/${id}.${ext}`;

    console.log('Processing upload:', { id, originalPath, originalFilename, ext, videoPath });

    // Copy file to permanent location
    fs.copyFileSync(originalPath, videoPath);
    console.log('Video file copied to:', videoPath);

    // Update database with file path
    updateVideo(id, { filePath: videoPath });

    // Extract audio for transcription
    const wav = `uploads/audio/${id}.wav`;
    await execPromise(`ffmpeg -y -i "${originalPath}" -ar 16000 -ac 1 "${wav}"`);

    updateVideo(id, { stage: "transcribing" });
    await execPromise(`
      venv/bin/python -m whisperx "${wav}" \
      --model small --compute_type int8 \
      --vad_method silero --output_dir uploads --output_format json
    `);

    const json = JSON.parse(fs.readFileSync(`uploads/${id}.json`));
    saveTranscript(id, json.segments.map(s => ({
      start: s.start, end: s.end, text: cleanText(s.text)
    })));

    // Clean up temporary files
    fs.unlinkSync(originalPath);
    fs.unlinkSync(wav);
    fs.unlinkSync(`uploads/${id}.json`);

    updateVideo(id, { status: "ready", stage: "ready" });
  } catch (e) {
    console.error(e);
    updateVideo(id, { status: "error", stage: "error" });
  }
}

/* ======================================================
   SEARCH (SQLITE)
====================================================== */
app.get("/search", (req, res) => {
  const { q, videoId } = req.query;
  if (!q || !videoId) return res.json([]);

  const rows = db.prepare(`
    SELECT start,end,text FROM transcript_segments
    WHERE video_id = ? AND text LIKE ?
    ORDER BY start LIMIT 20
  `).all(videoId, `%${q}%`);

  res.json(rows);
});

/* ======================================================
   GET TRANSCRIPT
====================================================== */
app.get("/api/transcript/:videoId", (req, res) => {
  const { videoId } = req.params;
  const rows = db.prepare(`
    SELECT start,end,text FROM transcript_segments
    WHERE video_id = ? ORDER BY start
  `).all(videoId);

  res.json(rows);
});

/* ======================================================
   GENERATE SUMMARY
====================================================== */
app.post("/api/generate-summary", async (req, res) => {
  const { videoId } = req.body;

  const rows = db.prepare(`
    SELECT text FROM transcript_segments
    WHERE video_id = ? ORDER BY start
  `).all(videoId);

  const fullTranscript = rows.map(r => r.text).join(" ");

  const prompt = `
Please provide a concise summary of the following video transcript. Include:
- Main topics covered
- Key points and takeaways
- Any important conclusions or recommendations

Keep the summary clear and organized.

Transcript:
${fullTranscript.slice(0, 8000)}
`;

  try {
    const r = await fetch("http://127.0.0.1:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model: "llama3.2", prompt, stream: false })
    });
    const data = await r.json();
    const summary = data.response.trim();

    // Save summary to database
    updateVideo(videoId, { summary });

    res.json({ summary });
  } catch (e) {
    console.error('Error generating summary:', e);
    res.status(500).json({ error: "Failed to generate summary. Make sure Ollama is running." });
  }
});

/* ======================================================
   ASK (OLLAMA)
====================================================== */
app.post("/ask", async (req, res) => {
  const { videoId, question } = req.body;
  const rows = db.prepare(`
    SELECT text FROM transcript_segments
    WHERE video_id = ? ORDER BY start
  `).all(videoId);

  const context = rows.map(r => r.text).join(" ").slice(0, 4000);

  const prompt = `
Use ONLY the transcript to answer.
If not present, say "I don't know".

Transcript:
${context}

Question: ${question}
`;

  try {
    const r = await fetch("http://127.0.0.1:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model: "llama3.2", prompt, stream: false })
    });
    const data = await r.json();
    res.json({ answer: data.response.trim() });
  } catch {
    res.json({ answer: "Failed to query Ollama." });
  }
});

/* ======================================================
   VIDEOS LIST
====================================================== */
app.get("/api/videos", (req, res) => {
  res.json(db.prepare(`SELECT * FROM videos ORDER BY created_at DESC`).all());
});

/* ======================================================
   VIDEO FILE PATH
====================================================== */
app.get("/api/video-file/:id", (req, res) => {
  const { id } = req.params;
  const videoDir = "uploads/videos";

  try {
    const files = fs.readdirSync(videoDir);
    console.log('Looking for video:', id);
    console.log('Available files:', files);

    const videoFile = files.find(f => f.startsWith(id + '.'));

    if (videoFile) {
      console.log('Found video file:', videoFile);
      res.json({ path: `${videoDir}/${videoFile}` });
    } else {
      console.log('Video file not found for id:', id);
      res.status(404).json({ error: "Video file not found", files });
    }
  } catch (e) {
    console.error('Error finding video file:', e);
    res.status(500).json({ error: "Failed to find video file", message: e.message });
  }
});

/* ======================================================
   DELETE SINGLE VIDEO
====================================================== */
app.delete("/api/videos/:id", (req, res) => {
  const { id } = req.params;

  try {
    // Get video info to find file path
    const video = db.prepare(`SELECT * FROM videos WHERE id = ?`).get(id);

    if (!video) {
      return res.status(404).json({ error: "Video not found" });
    }

    // Delete video file if it exists
    if (video.filePath && fs.existsSync(video.filePath)) {
      fs.unlinkSync(video.filePath);
      console.log('Deleted video file:', video.filePath);
    }

    // Delete from database
    db.prepare(`DELETE FROM transcript_segments WHERE video_id = ?`).run(id);
    db.prepare(`DELETE FROM videos WHERE id = ?`).run(id);

    console.log('Deleted video:', id);
    res.json({ success: true });
  } catch (e) {
    console.error('Error deleting video:', e);
    res.status(500).json({ error: "Failed to delete video", message: e.message });
  }
});

/* ======================================================
   DELETE ALL VIDEOS
====================================================== */
app.delete("/api/videos", (req, res) => {
  try {
    // Get all videos to delete their files
    const videos = db.prepare(`SELECT * FROM videos`).all();

    // Delete all video files
    videos.forEach(video => {
      if (video.filePath && fs.existsSync(video.filePath)) {
        fs.unlinkSync(video.filePath);
        console.log('Deleted video file:', video.filePath);
      }
    });

    // Delete all from database
    db.prepare(`DELETE FROM transcript_segments`).run();
    db.prepare(`DELETE FROM videos`).run();

    console.log('Deleted all videos');
    res.json({ success: true, count: videos.length });
  } catch (e) {
    console.error('Error deleting all videos:', e);
    res.status(500).json({ error: "Failed to delete videos", message: e.message });
  }
});

/* ======================================================
   INDIVIDUAL VIDEO PAGE ROUTE
====================================================== */
app.get("/video/:id", (req, res) => {
  const { id } = req.params;
  const video = db.prepare(`SELECT * FROM videos WHERE id = ?`).get(id);

  if (!video) {
    return res.status(404).send("Video not found");
  }

  // Serve the same index.html but with a query parameter
  res.redirect(`/?video=${id}`);
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
