# WhisperX Transcription App

A modern, AI-powered video transcription platform with interactive features including searchable transcripts, AI chat, and automatic summaries.

![WhisperX App](https://img.shields.io/badge/status-active-success.svg)
![Docker](https://img.shields.io/badge/docker-ready-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)

## Features

- 🎥 **YouTube & Upload Support** - Transcribe YouTube videos or upload your own files
- 🔍 **Smart Search** - Search transcripts and jump to specific moments
- 💬 **AI Chat** - Ask questions about video content using Ollama AI
- 📝 **Auto Summaries** - Generate AI-powered video summaries
- ⚡ **Interactive Transcript** - Click timestamps to navigate the video
- 🎨 **Modern UI** - Beautiful dark-themed interface with smooth animations
- 📱 **Responsive Design** - Works on desktop, tablet, and mobile

## Tech Stack

### Backend
- Node.js + Express
- WhisperX for transcription
- SQLite database
- Ollama for AI features

### Frontend
- React 18
- TailwindCSS
- Vite
- React Query

## Quick Start

### Using Docker (Recommended)

```bash
# Clone the repository
git clone https://github.com/yourusername/whisperx-app.git
cd whisperx-app

# Start with Docker Compose
docker-compose up -d

# Access the app at http://localhost:3000
```

### Manual Installation

#### Prerequisites
- Node.js 18+
- Python 3.11+
- FFmpeg
- Ollama (for AI features)

#### Setup

```bash
# Install Node.js dependencies
npm install
cd client && npm install && cd ..

# Create Python virtual environment
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install WhisperX
pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cpu
pip install git+https://github.com/m-bain/whisperx.git

# Install and start Ollama
# Visit https://ollama.ai to install
ollama pull llama3.2

# Start the application
npm start  # Backend (port 3000)
cd client && npm run dev  # Frontend (port 5174)
```

## Usage

### 1. Add a Video
- Click "Add YouTube Video" and paste a URL, or
- Click "Upload Video" to upload a local file

### 2. View Transcript
- Navigate through the interactive transcript
- Click timestamps to jump to specific moments in the video

### 3. Search Content
- Use the Search tab to find keywords
- Click results to jump to that moment

### 4. Generate Summary
- Click "Generate Summary" to create an AI summary
- Requires Ollama to be running with llama3.2 model

### 5. Ask AI Questions
- Use the AI Co-pilot chat to ask questions about the video
- Get instant answers based on the transcript

## Docker Deployment

See [DOCKER-DEPLOYMENT.md](./DOCKER-DEPLOYMENT.md) for detailed instructions on:
- Building Docker images
- Publishing to Docker Hub
- Production deployment
- Volume management

## API Endpoints

### Videos
- `GET /api/videos` - List all videos
- `POST /transcribe-youtube` - Transcribe YouTube video
- `POST /transcribe-upload` - Transcribe uploaded video
- `DELETE /api/videos/:id` - Delete single video
- `DELETE /api/videos` - Delete all videos

### Transcripts
- `GET /api/transcript/:videoId` - Get full transcript
- `GET /search?videoId=&q=` - Search transcript

### AI Features
- `POST /api/generate-summary` - Generate video summary
- `POST /ask` - Ask AI a question about the video

## Configuration

### Environment Variables

```bash
NODE_ENV=production  # or development
PORT=3000           # Server port
```

### Ollama Configuration

The app uses Ollama for AI features. Make sure Ollama is running on `http://localhost:11434` with the `llama3.2` model:

```bash
ollama pull llama3.2
ollama serve
```

## Project Structure

```
whisperx-app/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── services/      # API services
│   │   └── context/       # React context
│   └── package.json
├── server.js              # Express backend
├── Dockerfile             # Docker configuration
├── docker-compose.yml     # Docker Compose config
├── package.json           # Node.js dependencies
└── README.md
```

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgments

- [WhisperX](https://github.com/m-bain/whisperx) for speech recognition
- [Ollama](https://ollama.ai) for local AI inference
- [OpenAI Whisper](https://github.com/openai/whisper) for the base model

## Support

If you encounter any issues or have questions:
- Open an issue on GitHub
- Check the [DOCKER-DEPLOYMENT.md](./DOCKER-DEPLOYMENT.md) guide
- Review the troubleshooting section

## Roadmap

- [ ] Multi-language support
- [ ] Export transcripts (SRT, VTT, TXT)
- [ ] Speaker diarization
- [ ] Real-time transcription
- [ ] Playlist support
- [ ] Advanced search filters
- [ ] Custom AI models

---

Made with ❤️ using WhisperX, React, and Ollama
