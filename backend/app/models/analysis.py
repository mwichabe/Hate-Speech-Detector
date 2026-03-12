from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, Text, ForeignKey, JSON, func
from sqlalchemy.orm import relationship
from app.core.database import Base


class AnalysisResult(Base):
    __tablename__ = "analysis_results"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    text = Column(Text, nullable=False)
    platform = Column(String(50), default="manual")

    # Classification results
    is_hate_speech = Column(Boolean, nullable=False)
    confidence = Column(Float, nullable=False)
    label = Column(String(50), nullable=False)  # hate, offensive, neutral

    # Detailed scores
    scores = Column(JSON)  # {"toxic": 0.9, "severe_toxic": 0.1, ...}

    # Metadata
    model_used = Column(String(100), default="toxic-bert")
    processing_time_ms = Column(Float)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", backref="analyses")


class BatchAnalysis(Base):
    __tablename__ = "batch_analyses"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    name = Column(String(255))
    platform = Column(String(50))
    total_count = Column(Integer, default=0)
    hate_count = Column(Integer, default=0)
    offensive_count = Column(Integer, default=0)
    neutral_count = Column(Integer, default=0)
    status = Column(String(20), default="processing")  # processing, completed, failed
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    completed_at = Column(DateTime(timezone=True))

    user = relationship("User", backref="batch_analyses")
    results = relationship("AnalysisResult", secondary="batch_analysis_results", backref="batches")


class BatchAnalysisResult(Base):
    __tablename__ = "batch_analysis_results"

    batch_id = Column(Integer, ForeignKey("batch_analyses.id"), primary_key=True)
    analysis_id = Column(Integer, ForeignKey("analysis_results.id"), primary_key=True)
