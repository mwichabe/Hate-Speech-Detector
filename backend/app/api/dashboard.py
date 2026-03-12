from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func, case

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.models.analysis import AnalysisResult

router = APIRouter()


@router.get("/stats")
def get_dashboard_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get summary statistics for the dashboard."""
    base_q = db.query(AnalysisResult).filter(AnalysisResult.user_id == current_user.id)

    total = base_q.count()
    hate = base_q.filter(AnalysisResult.label == "hate_speech").count()
    offensive = base_q.filter(AnalysisResult.label == "offensive").count()
    neutral = base_q.filter(AnalysisResult.label == "neutral").count()

    avg_confidence = db.query(func.avg(AnalysisResult.confidence)).filter(
        AnalysisResult.user_id == current_user.id
    ).scalar() or 0

    return {
        "total_analyses": total,
        "hate_speech_count": hate,
        "offensive_count": offensive,
        "neutral_count": neutral,
        "hate_speech_rate": round(hate / total * 100, 1) if total else 0,
        "average_confidence": round(float(avg_confidence), 3),
    }


@router.get("/platform-breakdown")
def get_platform_breakdown(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get analysis breakdown by platform."""
    results = db.query(
        AnalysisResult.platform,
        func.count(AnalysisResult.id).label("total"),
        func.sum(case((AnalysisResult.label == "hate_speech", 1), else_=0)).label("hate"),
        func.sum(case((AnalysisResult.label == "offensive", 1), else_=0)).label("offensive"),
        func.sum(case((AnalysisResult.label == "neutral", 1), else_=0)).label("neutral"),
    ).filter(
        AnalysisResult.user_id == current_user.id
    ).group_by(AnalysisResult.platform).all()

    return [
        {
            "platform": r.platform,
            "total": r.total,
            "hate": r.hate,
            "offensive": r.offensive,
            "neutral": r.neutral,
        }
        for r in results
    ]


@router.get("/trend")
def get_trend(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get daily analysis trend for the last 30 days."""
    results = db.query(
        func.date(AnalysisResult.created_at).label("date"),
        func.count(AnalysisResult.id).label("total"),
        func.sum(case((AnalysisResult.label == "hate_speech", 1), else_=0)).label("hate"),
        func.sum(case((AnalysisResult.label == "offensive", 1), else_=0)).label("offensive"),
    ).filter(
        AnalysisResult.user_id == current_user.id
    ).group_by(
        func.date(AnalysisResult.created_at)
    ).order_by(
        func.date(AnalysisResult.created_at).desc()
    ).limit(30).all()

    return [
        {"date": str(r.date), "total": r.total, "hate": r.hate, "offensive": r.offensive}
        for r in results
    ]


@router.get("/recent")
def get_recent_analyses(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get the 10 most recent analyses."""
    from app.schemas.analysis import AnalysisResultResponse
    results = db.query(AnalysisResult).filter(
        AnalysisResult.user_id == current_user.id
    ).order_by(AnalysisResult.created_at.desc()).limit(10).all()
    return [AnalysisResultResponse.model_validate(r) for r in results]
