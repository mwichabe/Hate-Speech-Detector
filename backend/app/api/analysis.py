from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import Optional
from datetime import datetime

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.models.analysis import AnalysisResult, BatchAnalysis, BatchAnalysisResult
from app.schemas.analysis import (
    AnalyzeRequest,
    BatchAnalyzeRequest,
    AnalysisResultResponse,
    BatchAnalysisResponse,
    AnalysisListResponse,
)
from app.services.ml_service import analyze_text

router = APIRouter()


@router.post("/analyze", response_model=AnalysisResultResponse)
def analyze_single(
    request: AnalyzeRequest,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user),
):
    """Analyze a single piece of text for hate speech."""
    if not request.text.strip():
        raise HTTPException(status_code=400, detail="Text cannot be empty")

    result_data = analyze_text(request.text)

    db_result = AnalysisResult(
        user_id=current_user.id if current_user else None,
        text=request.text,
        platform=request.platform,
        is_hate_speech=result_data["is_hate_speech"],
        confidence=result_data["confidence"],
        label=result_data["label"],
        scores=result_data["scores"],
        processing_time_ms=result_data["processing_time_ms"],
        model_used="rule-based-v1",
    )
    db.add(db_result)
    db.commit()
    db.refresh(db_result)
    return db_result


@router.post("/analyze/batch", response_model=BatchAnalysisResponse)
def analyze_batch(
    request: BatchAnalyzeRequest,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user),
):
    """Analyze multiple texts in batch."""
    if not request.texts:
        raise HTTPException(status_code=400, detail="No texts provided")
    if len(request.texts) > 100:
        raise HTTPException(status_code=400, detail="Maximum 100 texts per batch")

    batch = BatchAnalysis(
        user_id=current_user.id if current_user else None,
        name=request.batch_name or f"Batch {datetime.utcnow().strftime('%Y-%m-%d %H:%M')}",
        platform=request.platform,
        total_count=len(request.texts),
        status="processing",
    )
    db.add(batch)
    db.commit()
    db.refresh(batch)

    hate_count = offensive_count = neutral_count = 0

    for text in request.texts:
        if not text.strip():
            continue
        result_data = analyze_text(text)

        db_result = AnalysisResult(
            user_id=current_user.id if current_user else None,
            text=text,
            platform=request.platform,
            is_hate_speech=result_data["is_hate_speech"],
            confidence=result_data["confidence"],
            label=result_data["label"],
            scores=result_data["scores"],
            processing_time_ms=result_data["processing_time_ms"],
            model_used="rule-based-v1",
        )
        db.add(db_result)
        db.flush()

        link = BatchAnalysisResult(batch_id=batch.id, analysis_id=db_result.id)
        db.add(link)

        if result_data["label"] == "hate_speech":
            hate_count += 1
        elif result_data["label"] == "offensive":
            offensive_count += 1
        else:
            neutral_count += 1

    batch.hate_count = hate_count
    batch.offensive_count = offensive_count
    batch.neutral_count = neutral_count
    batch.status = "completed"
    batch.completed_at = datetime.utcnow()
    db.commit()
    db.refresh(batch)
    return batch


@router.get("/history", response_model=AnalysisListResponse)
def get_history(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    label: Optional[str] = None,
    platform: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get analysis history for the current user."""
    query = db.query(AnalysisResult).filter(AnalysisResult.user_id == current_user.id)

    if label:
        query = query.filter(AnalysisResult.label == label)
    if platform:
        query = query.filter(AnalysisResult.platform == platform)

    total = query.count()
    items = query.order_by(AnalysisResult.created_at.desc()).offset((page - 1) * page_size).limit(page_size).all()

    return AnalysisListResponse(items=items, total=total, page=page, page_size=page_size)


@router.get("/history/{analysis_id}", response_model=AnalysisResultResponse)
def get_analysis(
    analysis_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = db.query(AnalysisResult).filter(
        AnalysisResult.id == analysis_id,
        AnalysisResult.user_id == current_user.id,
    ).first()
    if not result:
        raise HTTPException(status_code=404, detail="Analysis not found")
    return result


@router.delete("/history/{analysis_id}", status_code=204)
def delete_analysis(
    analysis_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = db.query(AnalysisResult).filter(
        AnalysisResult.id == analysis_id,
        AnalysisResult.user_id == current_user.id,
    ).first()
    if not result:
        raise HTTPException(status_code=404, detail="Analysis not found")
    db.delete(result)
    db.commit()


@router.get("/batches", response_model=list)
def get_batches(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    batches = db.query(BatchAnalysis).filter(
        BatchAnalysis.user_id == current_user.id
    ).order_by(BatchAnalysis.created_at.desc()).limit(20).all()
    return [BatchAnalysisResponse.model_validate(b) for b in batches]
