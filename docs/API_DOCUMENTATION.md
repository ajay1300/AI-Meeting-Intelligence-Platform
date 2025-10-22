# API Documentation

## Base URL

```
http://localhost:8000/api
```

## Authentication

Currently, no authentication is required. In production, implement API key or OAuth2 authentication.

## Endpoints

### Health Check

Check API and system health.

**Endpoint:** `GET /health/`

**Response:**
```json
{
  "ok": true,
  "database": true,
  "paths": true
}
```

---

### Upload Meeting

Upload an audio or video file for processing.

**Endpoint:** `POST /upload/`

**Request:**
- Content-Type: `multipart/form-data`
- Body: `file` (audio/video file)

**Supported Formats:**
- Audio: MP3, WAV, M4A, FLAC, OGG
- Video: MP4, AVI, MOV, MKV

**Response:**
```json
{
  "id": "a1b2c3d4e5f6...",
  "status": "uploaded"
}
```

**Status Codes:**
- `200`: Success
- `400`: Invalid file or missing filename
- `500`: Server error

**Processing Pipeline:**
1. File saved to uploads directory
2. Background task initiated:
   - Extract audio (if video)
   - Transcribe with OpenAI Whisper
   - Generate summary with GPT-4o-mini
   - Index in ChromaDB
3. Status updates: `uploaded` → `processing` → `completed`

---

### List Meetings

Retrieve all meetings, ordered by most recent.

**Endpoint:** `GET /meetings/`

**Response:**
```json
[
  {
    "id": "a1b2c3d4e5f6...",
    "title": "Q4 Planning Meeting",
    "filename": "meeting_2024_10_22.mp4",
    "mime_type": "video/mp4",
    "size_bytes": 15728640,
    "status": "completed",
    "created_at": "2024-10-22T14:30:00",
    "updated_at": "2024-10-22T14:35:00",
    "duration_sec": 1800.5,
    "sentiment_label": "collaborative",
    "topics_csv": "Planning, Budget, Strategy"
  }
]
```

**Fields:**
- `status`: `uploaded`, `processing`, `completed`, `error`
- `sentiment_label`: `positive`, `neutral`, `negative`, `collaborative`, `tense`, etc.

---

### Get Meeting Details

Retrieve full meeting details including transcript, summary, and insights.

**Endpoint:** `GET /meetings/{meeting_id}`

**Path Parameters:**
- `meeting_id` (string): Meeting ID

**Response:**
```json
{
  "id": "a1b2c3d4e5f6...",
  "title": "Q4 Planning Meeting",
  "filename": "meeting_2024_10_22.mp4",
  "status": "completed",
  "created_at": "2024-10-22T14:30:00",
  "updated_at": "2024-10-22T14:35:00",
  "sentiment_label": "collaborative",
  "topics_csv": "Planning, Budget, Strategy",
  "transcript_text": "Full transcript text...",
  "summary_text": "Meeting summary...",
  "segments": [
    {
      "id": 1,
      "start": 0.0,
      "end": 5.2,
      "speaker": null,
      "text": "Welcome everyone to the Q4 planning meeting."
    }
  ],
  "action_items": [
    {
      "id": 1,
      "text": "Prepare budget proposal by next week",
      "assignee": "John",
      "due_date": "2024-10-29",
      "status": "open"
    }
  ],
  "decisions": [
    {
      "id": 1,
      "text": "Approved Q4 marketing budget increase"
    }
  ],
  "topics": [
    {
      "id": 1,
      "tag": "Planning"
    },
    {
      "id": 2,
      "tag": "Budget"
    }
  ]
}
```

**Status Codes:**
- `200`: Success
- `404`: Meeting not found

---

### Search Meetings

Semantic search across meeting content using vector embeddings.

**Endpoint:** `POST /search/`

**Request:**
```json
{
  "q": "budget discussion",
  "limit": 8
}
```

**Parameters:**
- `q` (string, required): Search query
- `limit` (integer, optional): Max results (default: 8)

**Response:**
```json
{
  "results": [
    {
      "id": "meeting_id:0",
      "text": "We need to discuss the Q4 budget allocation...",
      "score": 0.85,
      "metadata": {
        "meeting_id": "a1b2c3d4e5f6...",
        "start": 120.5,
        "end": 135.2,
        "type": "segment"
      }
    }
  ]
}
```

**Search Types:**
- `segment`: Transcript segment
- `summary`: Meeting summary

**Note:** Lower scores indicate better matches (distance-based).

---

## Data Models

### Meeting

```typescript
interface Meeting {
  id: string;
  title: string | null;
  filename: string;
  mime_type: string | null;
  size_bytes: number | null;
  status: "uploaded" | "processing" | "completed" | "error";
  created_at: string;  // ISO 8601
  updated_at: string;  // ISO 8601
  duration_sec: number | null;
  sentiment_label: string | null;
  topics_csv: string | null;
}
```

### TranscriptSegment

```typescript
interface TranscriptSegment {
  id: number;
  start: number;  // seconds
  end: number;    // seconds
  speaker: string | null;
  text: string;
}
```

### ActionItem

```typescript
interface ActionItem {
  id: number;
  text: string;
  assignee: string | null;
  due_date: string | null;  // ISO 8601 or free text
  status: "open" | "completed";
}
```

### Decision

```typescript
interface Decision {
  id: number;
  text: string;
}
```

### TopicTag

```typescript
interface TopicTag {
  id: number;
  tag: string;
}
```

---

## Error Responses

All endpoints may return error responses in the following format:

```json
{
  "detail": "Error message description"
}
```

**Common Status Codes:**
- `400`: Bad Request (invalid input)
- `404`: Not Found
- `422`: Validation Error
- `500`: Internal Server Error

---

## Rate Limiting

Currently not implemented. Consider adding rate limiting in production using:
- `slowapi` library
- Nginx rate limiting
- API Gateway

---

## Pagination

Currently not implemented for `/meetings/` endpoint. For large datasets, implement cursor-based pagination:

```
GET /meetings/?cursor=abc123&limit=20
```

---

## Webhooks (Future)

For async processing notifications:

```json
{
  "event": "meeting.completed",
  "meeting_id": "a1b2c3d4e5f6...",
  "timestamp": "2024-10-22T14:35:00Z"
}
```

---

## Interactive Documentation

FastAPI automatically generates interactive API documentation:

- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc
- **OpenAPI JSON**: http://localhost:8000/openapi.json

