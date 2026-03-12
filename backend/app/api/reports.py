from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.models.report import Report
from app.models.analysis import AnalysisResult
from sqlalchemy import func

router = APIRouter()


@router.get("/")
def list_reports(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    reports = db.query(Report).filter(Report.user_id == current_user.id).order_by(Report.created_at.desc()).all()
    return reports


@router.post("/generate")
def generate_report(
    report_type: str = "summary",
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Auto-generate a report from analysis data."""
    total = db.query(AnalysisResult).filter(AnalysisResult.user_id == current_user.id).count()
    hate = db.query(AnalysisResult).filter(
        AnalysisResult.user_id == current_user.id,
        AnalysisResult.label == "hate_speech"
    ).count()
    offensive = db.query(AnalysisResult).filter(
        AnalysisResult.user_id == current_user.id,
        AnalysisResult.label == "offensive"
    ).count()
    neutral = db.query(AnalysisResult).filter(
        AnalysisResult.user_id == current_user.id,
        AnalysisResult.label == "neutral"
    ).count()

    report_data = {
        "total_analyses": total,
        "hate_speech": hate,
        "offensive": offensive,
        "neutral": neutral,
        "hate_rate": round(hate / total * 100, 1) if total else 0,
        "offensive_rate": round(offensive / total * 100, 1) if total else 0,
        "neutral_rate": round(neutral / total * 100, 1) if total else 0,
    }

    report = Report(
        user_id=current_user.id,
        title=f"Auto-generated {report_type.capitalize()} Report",
        report_type=report_type,
        data=report_data,
    )
    db.add(report)
    db.commit()
    db.refresh(report)
    return report


@router.get("/{report_id}")
def get_report(
    report_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    report = db.query(Report).filter(Report.id == report_id, Report.user_id == current_user.id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
    return report


@router.delete("/{report_id}", status_code=204)
def delete_report(
    report_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    report = db.query(Report).filter(Report.id == report_id, Report.user_id == current_user.id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
    db.delete(report)
    db.commit()
