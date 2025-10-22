# AI Meeting Intelligence Platform

A comprehensive web application that processes pre-recorded meeting audio/video to generate searchable, shareable meeting summaries and insights using OpenAI APIs.

## Features

- **Audio/Video Upload**: Support for MP4, WAV, MP3, and other common formats
- **High-Fidelity Transcription**: OpenAI Whisper API for accurate speech-to-text
- **AI-Powered Summarization**: GPT-4o-mini generates structured summaries with key topics, decisions, and action items
- **Sentiment Analysis**: Emotional tone analysis of conversations
- **Topic Modeling**: Automatic categorization and tagging
- **Vector Search**: Semantic search across meeting content using ChromaDB
- **Knowledge Graph**: Visual representation of meeting topics and relationships
- **Modern UI**: React + Tailwind CSS with responsive design

## Tech Stack

### Backend
- **Python FastAPI**: High-performance async API framework
- **SQLite**: Lightweight database for meeting metadata
- **OpenAI Python Client**: Whisper API (transcription) + GPT-4o-mini (LLM)
- **ChromaDB**: Vector database for semantic search
- **SQLModel**: Type-safe ORM for database operations

### Frontend
- **React + TypeScript**: Modern component-based UI
- **Tailwind CSS**: Utility-first styling
- **React Router**: Client-side routing
- **Recharts**: Data visualization
- **React Force Graph**: Knowledge graph visualization

## Prerequisites

- Python 3.11+
- Node.js 18+
- FFmpeg (for audio/video processing)
- OpenAI API Key

## Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd New_Meeting_API
```

### 2. Backend Setup

```bash
# Create virtual environment
python3 -m venv .venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate

# Install dependencies
pip install -r backend/requirements.txt

# Create .env file
cat > .env << EOF
OPENAI_API_KEY=your_openai_api_key_here
EOF
```

### 3. Frontend Setup

```bash
cd frontend
npm install
cd ..
```

### 4. Install FFmpeg

**macOS:**
```bash
brew install ffmpeg
```

**Ubuntu/Debian:**
```bash
sudo apt-get install ffmpeg
```

**Windows:**
Download from [ffmpeg.org](https://ffmpeg.org/download.html)

## Running the Application

### Start Backend Server

```bash
source .venv/bin/activate
cd backend
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The API will be available at `http://localhost:8000`
API documentation at `http://localhost:8000/docs`

### Start Frontend Development Server

```bash
cd frontend
npm start
```

The UI will be available at `http://localhost:3000`

## API Endpoints

### Health Check
```
GET /api/health/
```

### Upload Meeting
```
POST /api/upload/
Content-Type: multipart/form-data
Body: file (audio/video file)
```

### List Meetings
```
GET /api/meetings/
```

### Get Meeting Details
```
GET /api/meetings/{meeting_id}
```

### Search Meetings
```
POST /api/search/
Body: {"q": "search query", "limit": 8}
```

## Usage

1. **Upload a Meeting**: Click "Upload & Process" on the dashboard and select an audio/video file
2. **Wait for Processing**: The system will:
   - Extract audio (if video)
   - Transcribe using OpenAI Whisper
   - Generate summary, sentiment, topics using GPT-4o-mini
   - Index content in ChromaDB for search
3. **View Insights**: Click on a meeting card to see:
   - AI-generated summary
   - Full transcript with timestamps
   - Action items and decisions
   - Topic tags
   - Knowledge graph visualization
4. **Search**: Use the search bar to find specific content across all meetings

## Project Structure

```
New_Meeting_API/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI application
│   │   ├── config.py            # Settings and configuration
│   │   ├── db.py                # Database setup
│   │   ├── models/              # SQLModel database models
│   │   ├── schemas/             # Pydantic schemas
│   │   ├── routers/             # API endpoints
│   │   ├── services/            # Business logic
│   │   │   ├── openai_client.py
│   │   │   ├── transcription.py
│   │   │   ├── llm.py
│   │   │   ├── embeddings.py
│   │   │   └── pipeline.py
│   │   └── utils/               # Helper functions
│   ├── data/                    # Generated data (uploads, transcripts, etc.)
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/          # React components
│   │   ├── pages/               # Page components
│   │   ├── services/            # API client
│   │   └── App.tsx
│   └── package.json
├── docs/                        # Documentation
└── README.md
```

## Environment Variables

Create a `.env` file in the project root:

```env
# Required
OPENAI_API_KEY=sk-...

# Optional (defaults shown)
OPENAI_TRANSCRIPTION_MODEL=whisper-1
OPENAI_CHAT_MODEL=gpt-4o-mini
```

## Development

### Backend Development

```bash
# Run with auto-reload
uvicorn app.main:app --reload

# Run tests (if implemented)
pytest
```

### Frontend Development

```bash
# Start dev server
npm start

# Build for production
npm run build
```

## Troubleshooting

### FFmpeg Not Found
Ensure FFmpeg is installed and available in your PATH:
```bash
ffmpeg -version
```

### OpenAI API Errors
- Verify your API key is correct in `.env`
- Check your OpenAI account has sufficient credits
- Ensure you have access to Whisper and GPT-4o-mini models

### ChromaDB Issues
If ChromaDB fails to initialize, delete the chroma directory:
```bash
rm -rf backend/data/chroma
```

### Port Already in Use
Change the port in the startup commands:
```bash
# Backend
uvicorn app.main:app --reload --port 8001

# Frontend (edit package.json or set PORT env var)
PORT=3001 npm start
```

## License

MIT

## Contributing

Contributions are welcome! Please open an issue or submit a pull request.

