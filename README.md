# Hate Speech Detection Platform

> **Research Project:** *Hate Speech Detection Over Social Media Platforms*  
> **Author:** Akondo Jack Vincent (PA206/S/25424/24)  
> **Programme:** Master of Science in Computer Science  
> **Supervisors:** Dr. Catherine Mukunga · Dr. Stanley Mogaka  

A full-stack web application built to support the research study on hate speech detection using machine learning and NLP. The platform provides real-time text analysis, historical tracking, model benchmarking, and dataset management — all connected to a PostgreSQL database.

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Technology Stack](#technology-stack)
3. [Architecture](#architecture)
4. [Features](#features)
5. [API Reference](#api-reference)
6. [Getting Started](#getting-started)
   - [Prerequisites](#prerequisites)
   - [Option A: Docker Compose (Recommended)](#option-a-docker-compose-recommended)
   - [Option B: Manual Setup](#option-b-manual-setup)
7. [Database Schema](#database-schema)
8. [ML Model](#ml-model)
9. [Project Structure](#project-structure)
10. [Environment Variables](#environment-variables)
11. [Research Context](#research-context)

---

## Project Overview

This platform operationalises the research objectives described in the concept paper:

| Research Objective | Platform Feature |
|--------------------|-----------------|
| Analyse existing ML/DL model performance | Model Benchmarks page — compare accuracy, precision, recall, F1 |
| Evaluate limitations of current techniques | Analysis history with confidence scores and explanations |
| Synthesise detection methodologies | Batch analysis across platforms |
| Propose an optimised detection model | Modular ML engine (`ml_model.py`) — swap in BERT/RoBERTa |

---

## Technology Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18, Vite 5, Tailwind CSS 3, Recharts, React Router 6, Axios |
| **Backend** | Python 3.11, FastAPI, SQLAlchemy ORM, Pydantic v2, Uvicorn |
| **Database** | PostgreSQL 16 |
| **Container** | Docker, Docker Compose |
| **ML Engine** | Rule-based lexicon (demo); plug-in BERT/RoBERTa via `ml_model.py` |

---

## Architecture

```
┌─────────────────────────────────────────────────┐
│                   Browser                        │
│   React + Vite (port 5173)                       │
│   Pages: Dashboard | Analyzer | History |        │
│          Benchmarks | Datasets                   │
└────────────────────┬────────────────────────────┘
                     │ HTTP / Axios (proxied via Vite)
                     ▼
┌─────────────────────────────────────────────────┐
│              FastAPI Backend (port 8000)          │
│  Routers:                                         │
│  • POST /api/analyze          (single text)       │
│  • POST /api/analyze/batch    (up to 50 texts)    │
│  • GET  /api/analyses         (paginated history) │
│  • DELETE /api/analyses/:id                       │
│  • GET  /api/stats/*          (overview, platform,│
│                                category, timeline)│
│  • GET/POST /api/datasets                         │
│  • GET/POST /api/models                           │
│                                                   │
│  ML Engine: HateSpeechDetector                   │
│  ORM: SQLAlchemy → PostgreSQL                    │
└────────────────────┬────────────────────────────┘
                     │ SQLAlchemy / psycopg2
                     ▼
┌─────────────────────────────────────────────────┐
│           PostgreSQL 16 (port 5432)              │
│  Tables: analyses | datasets | model_benchmarks  │
└─────────────────────────────────────────────────┘
```

---

## Features

### Dashboard
- Summary statistics: total analyses, hate speech count, offensive count, normal count
- Interactive pie chart — label distribution
- 30-day activity timeline (line chart)
- Per-platform breakdown bar chart
- Research context summary

### Analyzer
- **Single text mode** — paste any social media text and receive instant classification
- **Batch mode** — paste up to 50 texts (one per line) for bulk analysis
- Platform tagging (Twitter, Facebook, Instagram, Reddit, TikTok, YouTube)
- Per-result display: label, confidence, hate/offensive/normal score bars, detected categories, flagged terms, explanation
- All results saved to PostgreSQL automatically

### Analysis History
- Paginated table of all past analyses (15 per page)
- Filter by platform and/or label
- Delete individual records
- Shows flagged terms inline

### Model Benchmarks
- Pre-loaded with 7 real research benchmarks (Logistic Regression → HateBERT)
- Visual accuracy/F1 bar chart
- Add new benchmark records via form
- Covers Traditional ML, Deep Learning, Transformer categories

### Datasets
- Register and browse hate speech datasets (HatEval, Davidson 2017, Founta 2018, etc.)
- Track sample size, languages, platforms, and sources

---

## API Reference

### Analyze Text
```
POST /api/analyze
Content-Type: application/json

{
  "text": "string (required, max 5000 chars)",
  "platform": "string (optional)",
  "source_label": "string (optional)"
}
```

**Response:**
```json
{
  "id": 1,
  "text": "...",
  "label": "hate_speech | offensive | normal",
  "confidence": 0.912,
  "hate_score": 0.912,
  "offensive_score": 0.045,
  "normal_score": 0.043,
  "categories": ["racial", "religious"],
  "severity": "high | medium | low | none",
  "flagged_words": ["word1"],
  "explanation": "Contains hate speech terms...",
  "created_at": "2024-01-15T10:30:00Z"
}
```

### Batch Analyze
```
POST /api/analyze/batch
{
  "texts": [
    { "text": "...", "platform": "Twitter" },
    { "text": "..." }
  ]
}
```
Returns array of analysis results (max 50 items).

### Analysis History
```
GET /api/analyses?skip=0&limit=20&platform=Twitter&label=hate_speech
```

### Statistics
```
GET /api/stats/overview
GET /api/stats/by-platform
GET /api/stats/by-category
GET /api/stats/timeline?days=30
```

### Datasets
```
GET  /api/datasets
POST /api/datasets
GET  /api/datasets/{id}
```

### Model Benchmarks
```
GET  /api/models
POST /api/models
```

### Health Check
```
GET /health  →  { "status": "healthy", "model_loaded": true }
```

Full interactive API docs available at **http://localhost:8000/docs** (Swagger UI) when the backend is running.

---

## Getting Started

### Prerequisites

- [Docker](https://docs.docker.com/get-docker/) and Docker Compose **OR**
- Python 3.11+, Node.js 20+, PostgreSQL 16

### Option A: Docker Compose (Recommended)

```bash
# 1. Clone / extract the project
cd hate-speech-detector

# 2. Start all services (db + backend + frontend)
docker-compose up --build

# 3. (Optional) Seed sample data
docker-compose exec backend python seed.py

# 4. Open the app
open http://localhost:5173
```

All three containers start in the correct order. The database is ready before the backend connects.

---

### Option B: Manual Setup

#### 1. PostgreSQL

Create a database:
```sql
CREATE DATABASE hate_speech_db;
```

#### 2. Backend

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure database URL
cp .env.example .env
# Edit .env and set DATABASE_URL if needed

# Start the API server
uvicorn main:app --reload --host 0.0.0.0 --port 8000

# (Optional) Seed sample data
python seed.py
```

The backend will auto-create all database tables on first start.

#### 3. Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start the dev server (proxies /api to localhost:8000)
npm run dev
```

Open **http://localhost:5173** in your browser.

---

## Database Schema

### `analyses`
| Column | Type | Description |
|--------|------|-------------|
| `id` | INTEGER PK | Auto-increment |
| `text` | TEXT | Input text |
| `label` | VARCHAR(50) | `hate_speech` / `offensive` / `normal` |
| `confidence` | FLOAT | Model confidence (0–1) |
| `hate_score` | FLOAT | Hate speech probability |
| `offensive_score` | FLOAT | Offensive language probability |
| `normal_score` | FLOAT | Normal speech probability |
| `categories` | JSON | e.g. `["racial","religious"]` |
| `severity` | VARCHAR(20) | `none` / `low` / `medium` / `high` |
| `platform` | VARCHAR(100) | Source platform |
| `source_label` | VARCHAR(255) | Optional label/tag |
| `flagged_words` | JSON | Detected trigger terms |
| `explanation` | TEXT | Human-readable explanation |
| `created_at` | TIMESTAMP | Record creation time |

### `datasets`
| Column | Type | Description |
|--------|------|-------------|
| `id` | INTEGER PK | |
| `name` | VARCHAR(255) | Dataset name |
| `description` | TEXT | |
| `source` | VARCHAR(255) | Origin (SemEval, Kaggle, etc.) |
| `num_samples` | INTEGER | Total records |
| `languages` | JSON | e.g. `["English","Spanish"]` |
| `platforms` | JSON | e.g. `["Twitter"]` |
| `created_at` | TIMESTAMP | |

### `model_benchmarks`
| Column | Type | Description |
|--------|------|-------------|
| `id` | INTEGER PK | |
| `model_name` | VARCHAR(255) | e.g. "BERT-base" |
| `model_type` | VARCHAR(100) | `traditional_ml` / `deep_learning` / `transformer` |
| `accuracy` | FLOAT | |
| `precision` | FLOAT | |
| `recall` | FLOAT | |
| `f1_score` | FLOAT | |
| `dataset_name` | VARCHAR(255) | Evaluation dataset |
| `notes` | TEXT | |
| `created_at` | TIMESTAMP | |

---

## ML Model

The detection engine lives in `backend/ml_model.py`. The current implementation uses a **rule-based lexicon** approach suitable for demo/research baseline purposes.

### Replacing with a Transformer Model

To use BERT/RoBERTa/HateBERT, update the `HateSpeechDetector.analyze()` method:

```python
# backend/ml_model.py
from transformers import pipeline

class HateSpeechDetector:
    def __init__(self):
        self.clf = pipeline(
            "text-classification",
            model="Hate-speech-CNERG/dehatebert-mono-english",
            return_all_scores=True
        )

    def analyze(self, text: str) -> dict:
        scores = self.clf(text[:512])[0]
        # map transformer output to the expected schema
        ...
```

No changes to the API, database, or frontend are required — only `ml_model.py` needs to be updated.

### Output Labels

| Label | Meaning |
|-------|---------|
| `hate_speech` | Content that attacks individuals or groups based on protected characteristics |
| `offensive` | Aggressive or profane language not targeting a specific group |
| `normal` | Benign content |

---

## Project Structure

```
hate-speech-detector/
├── docker-compose.yml
├── README.md
├── .gitignore
│
├── backend/
│   ├── main.py          # FastAPI app + all route handlers
│   ├── database.py      # SQLAlchemy engine + session factory
│   ├── models.py        # ORM table definitions
│   ├── schemas.py       # Pydantic request/response schemas
│   ├── crud.py          # Database query functions
│   ├── ml_model.py      # Hate speech detection engine
│   ├── seed.py          # Sample data seeder
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .env.example
│
└── frontend/
    ├── index.html
    ├── vite.config.js   # Dev proxy: /api → localhost:8000
    ├── tailwind.config.js
    ├── package.json
    ├── Dockerfile
    └── src/
        ├── main.jsx
        ├── App.jsx          # Layout + routing
        ├── index.css        # Tailwind + component classes
        ├── api/
        │   └── index.js     # Axios API client
        └── pages/
            ├── Dashboard.jsx
            ├── Analyzer.jsx
            ├── History.jsx
            ├── Benchmarks.jsx
            └── Datasets.jsx
```

---

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `DATABASE_URL` | `postgresql://postgres:postgres@localhost:5432/hate_speech_db` | PostgreSQL connection string |

---

## Research Context

This system directly operationalises the four research objectives in the concept paper:

1. **Objective 1** — Analyse existing model performance → *Benchmarks page* with 7 pre-loaded results spanning Logistic Regression (78.2% F1) through HateBERT (93.2% F1), confirming H1 (deep learning > traditional ML).

2. **Objective 2** — Evaluate limitations → *Confidence scores + explanations* surface low-confidence ambiguous cases; category breakdown reveals bias patterns; batch mode enables large-scale evaluation.

3. **Objective 3** — Synthesise methodologies → *Architecture supports plugging in any model* without changing the API; lexicon baseline establishes a floor for comparison.

4. **Objective 4** — Propose an optimised model → The modular `HateSpeechDetector` class is designed for direct replacement with a fine-tuned BERT/RoBERTa model as the next research phase.

---

*Built as supporting infrastructure for MSc Computer Science research at the Department of Computer Science.*
# Hate-Speech-Detector
