# Quick Start Guide

Get the AI Meeting Intelligence Platform running in 5 minutes!

## Prerequisites

- Python 3.11+
- Node.js 18+
- FFmpeg
- OpenAI API Key

## Step 1: Clone and Setup

```bash
git clone <your-repo-url>
cd New_Meeting_API
```

## Step 2: Configure OpenAI API Key

```bash
# Copy example env file
cp .env.example .env

# Edit .env and add your OpenAI API key
# OPENAI_API_KEY=sk-your-key-here
```

Get your API key from: https://platform.openai.com/api-keys

## Step 3: Install Dependencies

### Backend
```bash
python3 -m venv .venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate
pip install -r backend/requirements.txt
```

### Frontend
```bash
cd frontend
npm install
cd ..
```

## Step 4: Install FFmpeg

### macOS
```bash
brew install ffmpeg
```

### Ubuntu/Debian
```bash
sudo apt-get update
sudo apt-get install ffmpeg
```

### Windows
Download from: https://ffmpeg.org/download.html

## Step 5: Start the Application

### Option A: Use Startup Scripts (Recommended)

**Terminal 1 - Backend:**
```bash
./start_backend.sh
```

**Terminal 2 - Frontend:**
```bash
./start_frontend.sh
```

### Option B: Manual Start

**Terminal 1 - Backend:**
```bash
source .venv/bin/activate
cd backend
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm start
```

## Step 6: Access the Application

- **Frontend UI**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs

## Step 7: Upload Your First Meeting

1. Open http://localhost:3000
2. Click "Upload & Process"
3. Select an audio or video file (MP4, WAV, MP3)
4. Wait for processing (status updates automatically)
5. Click on the meeting card to view insights

## Troubleshooting

### "OPENAI_API_KEY not set"
- Make sure you created `.env` file
- Verify the API key starts with `sk-`
- Check the key is valid on OpenAI dashboard

### "FFmpeg not found"
```bash
# Verify installation
ffmpeg -version

# If not found, install using instructions above
```

### "Port already in use"
```bash
# Backend: Change port
uvicorn app.main:app --reload --port 8001

# Frontend: Set PORT environment variable
PORT=3001 npm start
```

### Database errors
```bash
# Reset database
rm backend/data/app.db
rm -rf backend/data/chroma

# Restart backend
```

## What's Next?

- Read the full [README.md](README.md) for detailed documentation
- Check [API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md) for API reference
- Read [TECHNICAL_WRITEUP.md](docs/TECHNICAL_WRITEUP.md) for architecture details

## Support

For issues or questions:
1. Check the troubleshooting section above
2. Review the documentation
3. Open an issue on GitHub

## Example Test Files

Don't have a meeting recording? Try these:
- Record a quick voice memo on your phone
- Use a sample MP3 from: https://www.soundhelix.com/examples
- Record a Zoom meeting (with permission!)

Happy analyzing! 🎉

