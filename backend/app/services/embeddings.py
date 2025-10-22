from __future__ import annotations
from typing import List, Dict
from pathlib import Path
import chromadb
from chromadb.utils import embedding_functions
from ..config import settings

_client = None
_collection = None


def get_client():
    global _client
    if _client is None:
        _client = chromadb.PersistentClient(path=str(settings.CHROMA_DIR))
    return _client


def get_collection():
    global _collection
    if _collection is None:
        ef = embedding_functions.SentenceTransformerEmbeddingFunction(model_name="all-MiniLM-L6-v2")
        _collection = get_client().get_or_create_collection(name="meetings", embedding_function=ef)
    return _collection


def upsert_meeting_docs(meeting_id: str, chunks: List[Dict]):
    col = get_collection()
    ids = [f"{meeting_id}:{i}" for i, _ in enumerate(chunks)]
    documents = [c["text"] for c in chunks]
    metadatas = [
        {"meeting_id": meeting_id, "start": c.get("start"), "end": c.get("end"), "type": c.get("type", "segment")}
        for c in chunks
    ]
    col.upsert(ids=ids, documents=documents, metadatas=metadatas)


def search(query: str, limit: int = 8):
    col = get_collection()
    res = col.query(query_texts=[query], n_results=limit)
    out = []
    for i in range(len(res.get("ids", [[]])[0])):
        out.append({
            "id": res["ids"][0][i],
            "text": res["documents"][0][i],
            "score": res["distances"][0][i] if "distances" in res else None,
            "metadata": res["metadatas"][0][i],
        })
    return out
