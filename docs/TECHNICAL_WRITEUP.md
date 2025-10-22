# Technical Writeup: AI Meeting Intelligence Platform

## Architecture Overview

This platform implements a modern, cloud-first architecture leveraging OpenAI's APIs for AI processing, with a FastAPI backend and React frontend.

### High-Level Architecture

```
┌─────────────┐      ┌──────────────┐      ┌─────────────┐
│   React     │─────▶│   FastAPI    │─────▶│  OpenAI API │
│  Frontend   │◀─────│   Backend    │◀─────│  (Whisper,  │
└─────────────┘      └──────────────┘      │   GPT-4o)   │
                            │               └─────────────┘
                            │
                     ┌──────┴──────┐
                     │             │
                ┌────▼────┐   ┌───▼────┐
                │ SQLite  │   │ Chroma │
                │   DB    │   │   DB   │
                └─────────┘   └────────┘
```

### Key Design Decisions

#### 1. Cloud-Based AI (OpenAI API) vs. Local Models

**Decision:** Use OpenAI APIs instead of local models (whisper.cpp, Ollama)

**Rationale:**
- **Accuracy**: OpenAI's Whisper and GPT-4o-mini provide state-of-the-art performance
- **Scalability**: No need for GPU infrastructure or model management
- **Maintenance**: OpenAI handles model updates and improvements
- **Cost-Effective for MVP**: Pay-per-use pricing ideal for variable workloads
- **Faster Development**: Simple API integration vs. complex local setup

**Trade-offs:**
- Requires internet connectivity
- API costs for high-volume usage
- Data sent to third-party (privacy considerations)
- Latency depends on API response times

**Mitigation:**
- Async processing with background tasks
- Clear user communication about processing status
- Option to add local model fallback in future

#### 2. Async Processing Pipeline

**Decision:** Background task processing with status updates

**Implementation:**
```python
@router.post("/upload/")
async def upload_meeting(background_tasks: BackgroundTasks, ...):
    # Save file immediately
    meeting = Meeting(status="uploaded")
    session.add(meeting)
    session.commit()
    
    # Process in background
    background_tasks.add_task(run_pipeline, meeting_id, file_path, session)
    
    return {"id": meeting_id, "status": "uploaded"}
```

**Benefits:**
- Immediate response to user (no timeout issues)
- Non-blocking API endpoints
- Better user experience with status polling
- Scalable to longer processing times

#### 3. SQLite for Metadata, ChromaDB for Search

**Decision:** Dual database approach

**Rationale:**
- **SQLite**: Perfect for structured metadata (meetings, action items, decisions)
  - Zero configuration
  - ACID compliance
  - Fast for relational queries
  - Easy to backup/migrate
  
- **ChromaDB**: Optimized for vector embeddings and semantic search
  - Built-in sentence-transformers integration
  - Efficient similarity search
  - Persistent storage
  - Simple API

**Alternative Considered:** PostgreSQL with pgvector
- Rejected for MVP due to additional setup complexity
- Could migrate to PostgreSQL for production scale

#### 4. React + Tailwind for Modern UI

**Decision:** Component-based UI with utility-first CSS

**Benefits:**
- Rapid development with Tailwind's utility classes
- TypeScript for type safety
- React's ecosystem (Router, hooks, etc.)
- Responsive design out of the box
- Easy to iterate and maintain

---

## AI Pipeline Implementation

### Pipeline Flow

```
Upload → Extract Audio → Transcribe → Summarize → Index → Complete
  ↓          ↓              ↓            ↓          ↓        ↓
saved    .wav file    Whisper API   GPT-4o-mini  ChromaDB  notify
```

### 1. Audio Extraction

**Tool:** FFmpeg via `ffmpeg-python`

```python
def extract_audio_to_wav(input_media: Path, output_wav: Path, sample_rate: int = 16000):
    stream = ffmpeg.input(str(input_media))
    audio = stream.audio
    ffmpeg.output(audio, str(output_wav), 
                  acodec="pcm_s16le", ac=1, ar=sample_rate)
          .overwrite_output()
          .run(quiet=True)
```

**Why 16kHz mono?**
- Whisper API accepts various formats, but 16kHz is optimal for speech
- Mono reduces file size and processing time
- PCM format for maximum compatibility

### 2. Transcription (OpenAI Whisper API)

```python
def transcribe_to_segments(audio_path: Path):
    client = get_openai_client()
    with open(audio_path, "rb") as f:
        resp = client.audio.transcriptions.create(
            model="whisper-1",
            file=f,
            response_format="verbose_json",
            temperature=0,
            prompt="Meeting audio transcription. Use punctuation and paragraphs."
        )
    return resp.text, resp.segments
```

**Key Parameters:**
- `verbose_json`: Returns timestamps for each segment
- `temperature=0`: Deterministic output
- `prompt`: Context hint for better formatting

**Limitations:**
- No native speaker diarization (who said what)
- Workaround: Prompt GPT to infer speakers from context in summary

### 3. Summarization (GPT-4o-mini)

```python
def summarize_with_openai(transcript: str):
    client = get_openai_client()
    resp = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": f"Transcript:\n\n{transcript}"}
        ],
        response_format={"type": "json_object"},
        temperature=0.2
    )
    return json.loads(resp.choices[0].message.content)
```

**System Prompt Design:**
```
You are an expert meeting analyst. Produce a structured JSON with:
- title: Concise meeting title
- summary: 3-6 paragraph comprehensive summary
- decisions: Array of key decisions
- action_items: Array of {text, assignee?, due_date?}
- topics: Array of main topics/categories
- sentiment: Overall emotional tone
```

**Why JSON format?**
- Structured output for easy parsing
- Type-safe extraction of fields
- Reduces post-processing complexity
- GPT-4o-mini natively supports JSON mode

**Temperature 0.2:**
- Low enough for consistency
- High enough for natural language

### 4. Embedding & Indexing (ChromaDB)

```python
def upsert_meeting_docs(meeting_id: str, chunks: List[Dict]):
    col = get_collection()  # Uses sentence-transformers "all-MiniLM-L6-v2"
    ids = [f"{meeting_id}:{i}" for i, _ in enumerate(chunks)]
    documents = [c["text"] for c in chunks]
    metadatas = [{"meeting_id": meeting_id, "start": c["start"], ...} for c in chunks]
    col.upsert(ids=ids, documents=documents, metadatas=metadatas)
```

**Indexed Content:**
- Individual transcript segments (with timestamps)
- Full meeting summary

**Search Implementation:**
```python
def search(query: str, limit: int = 8):
    col = get_collection()
    res = col.query(query_texts=[query], n_results=limit)
    return process_results(res)
```

**Why sentence-transformers?**
- Optimized for semantic similarity
- Fast inference (CPU-friendly)
- Good balance of quality and speed
- Open-source and well-maintained

---

## Challenges and Solutions

### Challenge 1: OpenAI API Rate Limits

**Problem:** Whisper API has rate limits; large files can timeout

**Solution:**
- Async processing with background tasks
- Status polling from frontend
- Error handling with retry logic (future enhancement)
- Consider batch processing for multiple files

### Challenge 2: Large Transcript Context

**Problem:** GPT-4o-mini has token limits (~128k input, but costs increase)

**Solution:**
```python
max_chars = 60000  # ~15k tokens
truncated = transcript[:max_chars]
if len(transcript) > max_chars:
    truncated += "\n\n[Transcript truncated for length]"
```

**Future Enhancement:**
- Chunked summarization with map-reduce pattern
- Hierarchical summarization (segment → section → full)

### Challenge 3: Speaker Diarization

**Problem:** Whisper API doesn't identify speakers

**Solutions Explored:**
1. **Pyannote.audio** (local model): Complex setup, GPU required
2. **GPT inference**: Prompt GPT to infer speakers from context
3. **Third-party API**: AssemblyAI, Deepgram (additional cost)

**Current Approach:** Store speaker field as null, allow GPT to infer in summary

**Future Enhancement:**
- Integrate pyannote.audio for local processing
- Or use AssemblyAI for production

### Challenge 4: Real-Time Progress Updates

**Problem:** User doesn't know processing status without polling

**Solution:**
- Frontend polls `/meetings/{id}` every 5 seconds
- Status field: `uploaded` → `processing` → `completed`
- UI shows loading spinner during processing

**Future Enhancement:**
- WebSocket connection for real-time updates
- Server-Sent Events (SSE) for progress streaming

### Challenge 5: FFmpeg Dependency

**Problem:** Users must install FFmpeg separately

**Solution:**
- Clear documentation in README
- Error message with installation instructions
- Health check endpoint validates FFmpeg availability

**Future Enhancement:**
- Docker image with FFmpeg pre-installed
- Or use cloud transcoding service (AWS MediaConvert)

---

## Performance Considerations

### Current Performance

**Typical Processing Time (10-minute meeting):**
1. Upload: < 1 second
2. Audio extraction: ~5 seconds
3. Whisper transcription: ~30-60 seconds
4. GPT summarization: ~10-20 seconds
5. ChromaDB indexing: ~2 seconds
**Total: ~50-90 seconds**

### Optimization Opportunities

1. **Parallel Processing:**
   - Extract audio while uploading (streaming)
   - Generate embeddings while GPT summarizes

2. **Caching:**
   - Cache OpenAI responses for identical files
   - Store embeddings to avoid recomputation

3. **Batch Processing:**
   - Queue multiple uploads
   - Process during off-peak hours

4. **CDN for Static Files:**
   - Serve React build from CDN
   - Reduce frontend load time

---

## Security Considerations

### Current Implementation

- No authentication (MVP only)
- CORS enabled for all origins
- Files stored locally without encryption
- OpenAI API key in environment variables

### Production Recommendations

1. **Authentication:**
   - JWT tokens or OAuth2
   - API key per user/organization
   - Rate limiting per user

2. **Data Protection:**
   - Encrypt files at rest
   - HTTPS for all connections
   - Sanitize file uploads (virus scanning)

3. **Access Control:**
   - User-based meeting ownership
   - Share permissions
   - Audit logs

4. **API Security:**
   - Rotate OpenAI API keys
   - Use separate keys per environment
   - Monitor usage and costs

---

## Scalability Path

### Current Limitations

- Single-server deployment
- SQLite (not ideal for concurrent writes)
- Local file storage
- No load balancing

### Scaling Strategy

**Phase 1: Vertical Scaling**
- Larger server instance
- More CPU/RAM for concurrent processing

**Phase 2: Database Migration**
- PostgreSQL with pgvector
- Managed database (AWS RDS, Supabase)

**Phase 3: Horizontal Scaling**
- Separate API and worker processes
- Celery + Redis for task queue
- S3 for file storage
- Load balancer (Nginx, AWS ALB)

**Phase 4: Microservices**
- Separate transcription service
- Separate summarization service
- Event-driven architecture (Kafka, RabbitMQ)

---

## Future Enhancements

1. **Real-Time Transcription:**
   - WebSocket streaming
   - Live meeting support

2. **Advanced Analytics:**
   - Speaking time per participant
   - Sentiment trends over time
   - Topic clustering across meetings

3. **Integrations:**
   - Zoom/Teams/Google Meet plugins
   - Calendar integration
   - Slack/Email notifications

4. **Collaboration:**
   - Multi-user access
   - Comments and annotations
   - Meeting templates

5. **Export Options:**
   - PDF reports
   - Word documents
   - Notion/Confluence sync

---

## Conclusion

This platform demonstrates a modern, cloud-first approach to AI-powered meeting analysis. By leveraging OpenAI's APIs, we achieve high accuracy and rapid development, while maintaining flexibility for future enhancements. The architecture is designed for easy iteration and scaling as requirements grow.

**Key Takeaways:**
- Cloud AI APIs enable rapid MVP development
- Async processing is essential for good UX
- Dual database approach (relational + vector) is effective
- Clear documentation and error handling are critical
- Security and scalability must be addressed for production

