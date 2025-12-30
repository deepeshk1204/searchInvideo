import express from "express";
import multer from "multer";
import fs from "fs";
import { exec } from "child_process";
import { randomUUID } from "crypto";
import { pipeline } from "@xenova/transformers";

const app = express();
const upload = multer({ dest: "uploads/" });

// Serve frontend + videos
app.use(express.json());
app.use(express.static("public"));
app.use("/videos", express.static("videos"));

// ---------- SEMANTIC EMBEDDER (LOAD ONCE) ----------
let embedder;
async function getEmbedder() {
  if (!embedder) {
    embedder = await pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2");
  }
  return embedder;
}

// ---------- UTILS ----------
function cosineSimilarity(a, b) {
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    sum += a[i] * b[i];
  }
  return sum;
}

// ---------- TRANSCRIBE ----------
app.post("/transcribe", upload.single("video"), async (req, res) => {
  if (!req.file) return res.status(400).send("No video uploaded");

  const videoId = randomUUID();

  const videoPath = `videos/${videoId}.mp4`;
  const audioPath = `uploads/${videoId}.wav`;
  const transcriptPath = `transcripts/${videoId}.json`;
  const indexPath = `indexes/${videoId}.json`;

  // Move uploaded video to playable location
  fs.renameSync(req.file.path, videoPath);

  // Run ffmpeg + WhisperX
  const cmd = `
  ffmpeg -y -i ${videoPath} -ar 16000 -ac 1 ${audioPath} &&
  venv/bin/whisperx ${audioPath} \
    --model small \
    --compute_type int8 \
    --vad_method silero \
    --output_dir transcripts \
    --output_format json
`;

  exec(cmd, { shell: "/bin/bash" }, async (err) => {
    if (err) {
      console.error(err);
      return res.status(500).send("Transcription failed");
    }

    // ---------- BUILD SEMANTIC INDEX ----------
    const transcript = JSON.parse(fs.readFileSync(transcriptPath, "utf-8"));

    const embedder = await getEmbedder();
    const vectors = [];

    for (const seg of transcript.segments) {
      const emb = await embedder(seg.text, { pooling: "mean" });
      vectors.push({
        start: seg.start,
        end: seg.end,
        text: seg.text,
        embedding: emb.data,
      });
    }

    fs.writeFileSync(indexPath, JSON.stringify(vectors));

    res.json({ videoId });
  });
});

// ---------- SEARCH (SEMANTIC + SENTENCE LEVEL) ----------
app.get("/search", async (req, res) => {
  const { q, videoId } = req.query;
  if (!q || !videoId) {
    return res.status(400).send("Missing query or videoId");
  }

  const indexPath = `indexes/${videoId}.json`;
  if (!fs.existsSync(indexPath)) return res.json([]);

  const embedder = await getEmbedder();
  const queryEmbedding = (await embedder(q, { pooling: "mean" })).data;

  const vectors = JSON.parse(fs.readFileSync(indexPath, "utf-8"));

  const results = vectors
    .map((v) => ({
      start: v.start,
      end: v.end,
      text: v.text,
      score: cosineSimilarity(queryEmbedding, v.embedding),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  res.json(results);
});

app.post("/transcribe-youtube-old", async (req, res) => {
  const { url } = req.body;
  if (!url) return res.status(400).send("Missing YouTube URL");

  const videoId = randomUUID();
  const videoTemplate = `videos/${videoId}.%(ext)s`;
  const audioPath = `uploads/${videoId}.wav`;

  // 1️⃣ Download video
  const downloadCmd = `
    yt-dlp -f "bv*+ba/b" -o "${videoTemplate}" "${url}"
  `;

  exec(downloadCmd, { shell: "/bin/bash" }, (err) => {
    if (err) {
      console.error(err);
      return res.status(500).send("YouTube download failed");
    }

    // 2️⃣ Find the downloaded file (whatever extension it has)
    const videoFile = fs
      .readdirSync("videos")
      .find((f) => f.startsWith(videoId));

    if (!videoFile) {
      return res.status(500).send("Downloaded video not found");
    }

    const videoPath = `videos/${videoFile}`;

    // 3️⃣ Extract audio + transcribe
    const transcribeCmd = `
      ffmpeg -y -i "${videoPath}" -ar 16000 -ac 1 "${audioPath}" &&
      venv/bin/whisperx "${audioPath}" \
        --model small \
        --compute_type int8 \
        --vad_method silero \
        --output_dir transcripts \
        --output_format json
    `;

    exec(transcribeCmd, { shell: "/bin/bash" }, async (err) => {
      if (err) {
        console.error(err);
        return res.status(500).send("Transcription failed");
      }

      // build semantic index (reuse existing logic)
      const transcript = JSON.parse(
        fs.readFileSync(`transcripts/${videoId}.json`, "utf-8")
      );

      const embedder = await getEmbedder();
      const vectors = [];

      for (const seg of transcript.segments) {
        const emb = await embedder(seg.text, { pooling: "mean" });
        vectors.push({
          start: seg.start,
          end: seg.end,
          text: seg.text,
          embedding: emb.data,
        });
      }

      fs.writeFileSync(`indexes/${videoId}.json`, JSON.stringify(vectors));

      res.json({ videoId, videoFile });
    });
  });
});

app.post("/transcribe-youtube", async (req, res) => {
  const { url } = req.body;
  if (!url) return res.status(400).send("Missing YouTube URL");

  const youtubeId = url.split("v=")[1].split("&")[0];
  const videoId = randomUUID();

  const audioPath = `uploads/${videoId}.wav`;
  const transcriptPath = `transcripts/${videoId}.json`;
  const indexPath = `indexes/${videoId}.json`;
  const metaPath = `videos/${videoId}.json`;

  const cmd = `
    yt-dlp -f bestaudio \
      --extract-audio \
      --audio-format wav \
      -o "${audioPath}" \
      "${url}" &&
    venv/bin/whisperx "${audioPath}" \
      --model small \
      --compute_type int8 \
      --vad_method silero \
      --output_dir transcripts \
      --output_format json
  `;

  exec(cmd, { shell: "/bin/bash" }, async (err) => {
    if (err) {
      console.error(err);
      return res.status(500).send("YouTube transcription failed");
    }

    // delete audio (save space)
    fs.unlinkSync(audioPath);

    // save metadata instead of video
    fs.writeFileSync(metaPath, JSON.stringify({
      type: "youtube",
      youtubeId,
      url
    }));

    // build semantic index
    const transcript = JSON.parse(
      fs.readFileSync(transcriptPath, "utf-8")
    );

    const embedder = await getEmbedder();
    const vectors = [];

    for (const seg of transcript.segments) {
      const emb = await embedder(seg.text, { pooling: "mean" });
      vectors.push({
        start: seg.start,
        end: seg.end,
        text: seg.text,
        embedding: emb.data
      });
    }

    fs.writeFileSync(indexPath, JSON.stringify(vectors));

    res.json({
      videoId,
      type: "youtube",
      youtubeId
    });
  });
});


app.get("/api/videos", (req, res) => {
  const indexFiles = fs.readdirSync("indexes");

  const videos = indexFiles.map(file => {
    const videoId = file.replace(".json", "");

    const videoFile = fs
      .readdirSync("videos")
      .find(v => v.startsWith(videoId));

    return {
      videoId,
      videoFile
    };
  }).filter(v => v.videoFile);

  res.json(videos);
});

// ---------- SERVER ----------
app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
