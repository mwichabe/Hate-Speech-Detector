from fastapi import FastAPI, HTTPException, Depends, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List, Optional
import uvicorn

from database import get_db, engine
import models
import schemas
import crud
from ml_model import HateSpeechDetector

models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Hate Speech Detection API",
    description="API for detecting hate speech on social media platforms",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

detector = HateSpeechDetector()


@app.get("/")
def root():
    return {"message": "Hate Speech Detection API", "version": "1.0.0", "status": "running"}


@app.get("/health")
def health_check():
    return {"status": "healthy", "model_loaded": True}


@app.post("/api/analyze", response_model=schemas.AnalysisResult)
def analyze_text(request: schemas.AnalysisRequest, db: Session = Depends(get_db)):
    result = detector.analyze(request.text)
    db_record = crud.create_analysis(db, request.text, result, request.platform, request.source_label)
    result["id"] = db_record.id
    result["created_at"] = db_record.created_at.isoformat()
    return result


@app.post("/api/analyze/batch", response_model=List[schemas.AnalysisResult])
def analyze_batch(request: schemas.BatchAnalysisRequest, db: Session = Depends(get_db)):
    results = []
    for item in request.texts[:50]:
        result = detector.analyze(item.text)
        db_record = crud.create_analysis(db, item.text, result, item.platform, item.source_label)
        result["id"] = db_record.id
        result["created_at"] = db_record.created_at.isoformat()
        results.append(result)
    return results


@app.get("/api/analyses", response_model=schemas.PaginatedAnalyses)
def get_analyses(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    platform: Optional[str] = None,
    label: Optional[str] = None,
    db: Session = Depends(get_db)
):
    analyses, total = crud.get_analyses(db, skip=skip, limit=limit, platform=platform, label=label)
    return {"items": analyses, "total": total, "skip": skip, "limit": limit}


@app.get("/api/analyses/{analysis_id}", response_model=schemas.AnalysisRecord)
def get_analysis(analysis_id: int, db: Session = Depends(get_db)):
    record = crud.get_analysis_by_id(db, analysis_id)
    if not record:
        raise HTTPException(status_code=404, detail="Analysis not found")
    return record


@app.delete("/api/analyses/{analysis_id}")
def delete_analysis(analysis_id: int, db: Session = Depends(get_db)):
    success = crud.delete_analysis(db, analysis_id)
    if not success:
        raise HTTPException(status_code=404, detail="Analysis not found")
    return {"message": "Deleted successfully"}


@app.get("/api/stats/overview", response_model=schemas.StatsOverview)
def get_stats_overview(db: Session = Depends(get_db)):
    return crud.get_overview_stats(db)


@app.get("/api/stats/by-platform")
def get_stats_by_platform(db: Session = Depends(get_db)):
    return crud.get_stats_by_platform(db)


@app.get("/api/stats/by-category")
def get_stats_by_category(db: Session = Depends(get_db)):
    return crud.get_stats_by_category(db)


@app.get("/api/stats/timeline")
def get_timeline_stats(days: int = Query(30, ge=1, le=365), db: Session = Depends(get_db)):
    return crud.get_timeline_stats(db, days=days)


@app.get("/api/datasets", response_model=List[schemas.Dataset])
def get_datasets(db: Session = Depends(get_db)):
    return crud.get_datasets(db)


@app.post("/api/datasets", response_model=schemas.Dataset)
def create_dataset(dataset: schemas.DatasetCreate, db: Session = Depends(get_db)):
    return crud.create_dataset(db, dataset)


@app.get("/api/datasets/{dataset_id}", response_model=schemas.Dataset)
def get_dataset(dataset_id: int, db: Session = Depends(get_db)):
    db_dataset = crud.get_dataset_by_id(db, dataset_id)
    if not db_dataset:
        raise HTTPException(status_code=404, detail="Dataset not found")
    return db_dataset


@app.get("/api/models", response_model=List[schemas.ModelBenchmark])
def get_model_benchmarks(db: Session = Depends(get_db)):
    return crud.get_model_benchmarks(db)


@app.post("/api/models", response_model=schemas.ModelBenchmark)
def create_model_benchmark(benchmark: schemas.ModelBenchmarkCreate, db: Session = Depends(get_db)):
    return crud.create_model_benchmark(db, benchmark)


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
