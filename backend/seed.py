"""Seed database with sample data for demo purposes."""
import sys
import os
sys.path.insert(0, os.path.dirname(__file__))

from database import SessionLocal, engine
import models
import crud
import schemas
from ml_model import HateSpeechDetector

models.Base.metadata.create_all(bind=engine)

SAMPLE_TEXTS = [
    ("I love how diverse our community is! Everyone deserves respect.", "Twitter", "normal"),
    ("Great game yesterday, the team played really well!", "Facebook", "normal"),
    ("This weather is absolutely terrible, I hate rain!", "Twitter", "normal"),
    ("You are such an idiot for believing that nonsense.", "Twitter", "offensive"),
    ("Shut up, nobody cares about your stupid opinion.", "Facebook", "offensive"),
    ("Go to hell with your pathetic excuses.", "Reddit", "offensive"),
    ("These people don't belong in our country.", "Twitter", "hate_speech"),
    ("Death to all traitors and enemies of the nation!", "Facebook", "hate_speech"),
    ("Kill all the infidels who oppose us!", "Reddit", "hate_speech"),
    ("Women should go back to the kitchen where they belong.", "Twitter", "hate_speech"),
    ("I completely disagree with this policy proposal.", "Facebook", "normal"),
    ("This restaurant has terrible service, very disappointing.", "Twitter", "normal"),
    ("You worthless piece of trash, get out of here.", "Reddit", "offensive"),
    ("All immigrants are criminals and should be deported.", "Facebook", "hate_speech"),
    ("Science has proven climate change is real and urgent.", "Twitter", "normal"),
]

SAMPLE_DATASETS = [
    {
        "name": "HatEval 2019",
        "description": "SemEval-2019 Task 5: Multilingual detection of hate speech against immigrants and women",
        "source": "SemEval",
        "num_samples": 13000,
        "languages": ["English", "Spanish"],
        "platforms": ["Twitter"],
    },
    {
        "name": "Davidson et al. (2017)",
        "description": "Automated hate speech detection and the problem of offensive language",
        "source": "Cornell",
        "num_samples": 24783,
        "languages": ["English"],
        "platforms": ["Twitter"],
    },
    {
        "name": "Founta et al. (2018)",
        "description": "Large scale crowdsourcing and characterization of Twitter abusive behavior",
        "source": "Aristotle University",
        "num_samples": 80000,
        "languages": ["English"],
        "platforms": ["Twitter"],
    },
]

SAMPLE_BENCHMARKS = [
    {"model_name": "Logistic Regression (TF-IDF)", "model_type": "traditional_ml", "accuracy": 0.782, "precision": 0.741, "recall": 0.718, "f1_score": 0.729, "dataset_name": "Davidson et al. (2017)"},
    {"model_name": "SVM (Bag-of-Words)", "model_type": "traditional_ml", "accuracy": 0.801, "precision": 0.768, "recall": 0.745, "f1_score": 0.756, "dataset_name": "Davidson et al. (2017)"},
    {"model_name": "BiLSTM", "model_type": "deep_learning", "accuracy": 0.841, "precision": 0.819, "recall": 0.807, "f1_score": 0.813, "dataset_name": "Davidson et al. (2017)"},
    {"model_name": "CNN + Word2Vec", "model_type": "deep_learning", "accuracy": 0.856, "precision": 0.832, "recall": 0.821, "f1_score": 0.826, "dataset_name": "Davidson et al. (2017)"},
    {"model_name": "BERT-base", "model_type": "transformer", "accuracy": 0.912, "precision": 0.898, "recall": 0.887, "f1_score": 0.892, "dataset_name": "Davidson et al. (2017)"},
    {"model_name": "RoBERTa", "model_type": "transformer", "accuracy": 0.931, "precision": 0.918, "recall": 0.909, "f1_score": 0.913, "dataset_name": "Davidson et al. (2017)"},
    {"model_name": "HateBERT", "model_type": "transformer", "accuracy": 0.947, "precision": 0.936, "recall": 0.928, "f1_score": 0.932, "dataset_name": "HatEval 2019"},
]


def seed():
    db = SessionLocal()
    detector = HateSpeechDetector()
    try:
        # Seed analyses
        print("Seeding analyses...")
        for text, platform, _ in SAMPLE_TEXTS:
            result = detector.analyze(text)
            crud.create_analysis(db, text, result, platform, None)

        # Seed datasets
        print("Seeding datasets...")
        for ds in SAMPLE_DATASETS:
            obj = schemas.DatasetCreate(**ds)
            crud.create_dataset(db, obj)

        # Seed benchmarks
        print("Seeding model benchmarks...")
        for bm in SAMPLE_BENCHMARKS:
            obj = schemas.ModelBenchmarkCreate(**bm)
            crud.create_model_benchmark(db, obj)

        print("✅ Seeding complete!")
    finally:
        db.close()


if __name__ == "__main__":
    seed()
