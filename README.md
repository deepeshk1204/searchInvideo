# WhisperX Test

A video transcription service that extracts and processes YouTube video transcripts using WhisperX, with AI-powered Q&A capabilities via Ollama.

## Features

- **YouTube Video Transcription**: Download and transcribe YouTube videos
- **Smart Caption Handling**: Attempts to use existing captions before transcribing
- **WhisperX Integration**: High-quality audio transcription with speaker diarization
- **AI Q&A**: Ask questions about video content using Ollama (llama3.2)
- **Search**: Full-text search across transcripts
- **SQLite Storage**: Efficient storage of videos and transcript segments

## Prerequisites

- Node.js (v16+)
- Python 3.x
- [yt-dlp](https://github.com/yt-dlp/yt-dlp)
- [WhisperX](https://github.com/m-bain/whisperX)
- [Ollama](https://ollama.ai) with llama3.2 model

## Installation

### 1. Install Node Dependencies

```bash
npm install
```

### 2. Setup Python Virtual Environment

```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install whisperx
```

### 3. Install yt-dlp

```bash
# macOS
brew install yt-dlp

# Or via pip
pip install yt-dlp
```

### 4. Install Ollama

Download from [ollama.ai](https://ollama.ai) and install llama3.2:

```bash
ollama pull llama3.2:latest
```

## Usage

### Start the Server

```bash
npm start
```

The server will run on `http://localhost:3000`

### API Endpoints

#### Transcribe YouTube Video

```bash
POST /transcribe-youtube
Content-Type: application/json

{
  "url": "https://www.youtube.com/watch?v=VIDEO_ID"
}
```

Returns: `{ "videoId": "uuid" }`

#### List Videos

```bash
GET /api/videos
```

Returns array of videos with metadata and status.

#### Ask Questions

```bash
POST /ask
Content-Type: application/json

{
  "videoId": "uuid",
  "question": "What is this video about?"
}
```

#### Search Transcript

```bash
GET /search?videoId=uuid&q=search+term
```

## How It Works

1. **Metadata Fetch**: Extracts video title, ID, and description using yt-dlp
2. **Caption Check**: Attempts to download existing captions (faster)
3. **Audio Download**: If no captions, downloads audio in WAV format
4. **Transcription**: Uses WhisperX with the `small` model and Silero VAD
5. **Storage**: Saves segments to SQLite with timestamps
6. **Q&A**: Uses Ollama to answer questions based on transcript context

## Project Structure

```
whisperx-test/
├── server.js           # Main Express server
├── public/             # Static frontend files
├── uploads/            # Temporary audio/transcript files
├── app.db              # SQLite database
└── venv/               # Python virtual environment
```

## Database Schema

### videos

- `id`: UUID primary key
- `type`: Video type (e.g., "youtube")
- `title`: Video title
- `youtubeId`: YouTube video ID
- `url`: Original URL
- `status`: "processing" | "ready" | "error"
- `stage`: Current processing stage
- `description`: Video description
- `created_at`: Timestamp

### transcript_segments

- `id`: Auto-increment ID
- `video_id`: Foreign key to videos
- `start`: Segment start time (seconds)
- `end`: Segment end time (seconds)
- `text`: Transcript text

## Processing Stages

1. `fetching_metadata` - Getting video info
2. `checking_captions` - Looking for existing captions
3. `downloading_audio` - Downloading audio (if needed)
4. `transcribing` - Running WhisperX
5. `ready` - Complete and ready for queries
6. `error` - Failed processing

## Configuration

The transcription uses:
- WhisperX model: `small`
- Compute type: `int8`
- VAD method: `silero`
- Output format: `json`

Modify these in [server.js:224-230](server.js#L224-L230) as needed.

## Notes

- Chrome cookies are used for yt-dlp authentication
- Temporary files (audio, JSON) are cleaned up after processing
- Transcript context is limited to 4000 characters for Ollama queries
- Search returns up to 20 matching segments

## License

MIT
