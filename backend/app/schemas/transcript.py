from pydantic import BaseModel


class SearchQuery(BaseModel):
    q: str
    limit: int = 8
