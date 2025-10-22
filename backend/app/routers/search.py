from __future__ import annotations
from fastapi import APIRouter
from ..services.embeddings import search as vector_search
from ..schemas.transcript import SearchQuery

router = APIRouter(prefix="/search", tags=["search"]) 


@router.post("/")
async def search(q: SearchQuery):
    results = vector_search(q.q, q.limit)
    return {"results": results}
