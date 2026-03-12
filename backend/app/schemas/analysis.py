from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from datetime import datetime


class AnalyzeRequest(BaseModel):
    text: str
    platform: Optional[str] = "manual"


class BatchAnalyzeRequest(BaseModel):
    texts: List[str]
    platform: Optional[str] = "manual"
    batch_name: Optional[str] = None


class AnalysisScore(BaseModel):
    toxic: float
    severe_toxic: float
    obscene: float
    threat: float
    insult: float
    identity_hate: float


class AnalysisResultResponse(BaseModel):
    id: int
    text: str
    platform: str
    is_hate_speech: bool
    confidence: float
    label: str
    scores: Optional[Dict[str, Any]] = None
    model_used: str
    processing_time_ms: Optional[float] = None
    created_at: datetime

    class Config:
        from_attributes = True


class BatchAnalysisResponse(BaseModel):
    id: int
    name: Optional[str]
    platform: Optional[str]
    total_count: int
    hate_count: int
    offensive_count: int
    neutral_count: int
    status: str
    created_at: datetime
    completed_at: Optional[datetime] = None
    results: Optional[List[AnalysisResultResponse]] = None

    class Config:
        from_attributes = True


class AnalysisListResponse(BaseModel):
    items: List[AnalysisResultResponse]
    total: int
    page: int
    page_size: int
