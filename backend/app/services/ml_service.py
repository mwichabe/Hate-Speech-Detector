"""
Hate Speech Detection Service
Uses a rule-based + keyword approach as fallback when transformer models aren't available.
In production, swap detect_text() with the transformer pipeline.
"""

import time
import re
from typing import Dict, Any


# Hate speech keyword categories (simplified for demo)
HATE_PATTERNS = {
    "racial": [
        r'\b(nigger|nigga|chink|spic|kike|wetback|gook|towelhead|sandnigger)\b',
    ],
    "gender": [
        r'\b(bitch|whore|slut|cunt|feminazi)\b',
    ],
    "religious": [
        r'\b(islamophob|antisemit|jew hate|muslim hate)\b',
    ],
    "homophobic": [
        r'\b(faggot|dyke|tranny|homo)\b',
    ],
    "violence": [
        r'\b(kill (all|them|those)|genocide|exterminate|massacre|lynch)\b',
        r'\b(go die|kys|kill yourself)\b',
    ],
}

OFFENSIVE_PATTERNS = [
    r'\b(idiot|stupid|moron|dumb|asshole|bastard|jerk|loser|retard|retarded)\b',
    r'\b(fuck|shit|damn|crap|hell|ass|piss)\b',
]

THREAT_PATTERNS = [
    r'\b(i will (kill|hurt|attack|destroy|rape))\b',
    r'\b(you (will|should|deserve to) (die|suffer|burn))\b',
]


def _check_patterns(text: str, patterns: list) -> bool:
    text_lower = text.lower()
    for pattern in patterns:
        if re.search(pattern, text_lower, re.IGNORECASE):
            return True
    return False


def analyze_text(text: str) -> Dict[str, Any]:
    """
    Analyze text for hate speech.
    Returns classification scores and label.
    
    In production, replace this with:
    from transformers import pipeline
    classifier = pipeline("text-classification", model="unitary/toxic-bert")
    result = classifier(text)
    """
    start_time = time.time()

    text_lower = text.lower()

    # Check for hate speech patterns
    hate_score = 0.0
    hate_categories = []

    for category, patterns in HATE_PATTERNS.items():
        if _check_patterns(text, patterns):
            hate_score = max(hate_score, 0.92)
            hate_categories.append(category)

    # Check threats
    if _check_patterns(text, THREAT_PATTERNS):
        hate_score = max(hate_score, 0.85)
        hate_categories.append("threat")

    # Check offensive
    offensive_score = 0.0
    if _check_patterns(text, OFFENSIVE_PATTERNS):
        offensive_score = 0.75

    # If hate score is 0, use text length heuristics + sentiment keywords
    negative_words = ["hate", "despise", "disgusting", "terrible", "horrible", "awful", "worst", "trash"]
    negative_count = sum(1 for w in negative_words if w in text_lower)

    if hate_score == 0 and offensive_score == 0:
        # Mild negative sentiment
        if negative_count >= 2:
            offensive_score = 0.45
        elif negative_count == 1:
            offensive_score = 0.2

    # Normalize scores
    toxic = hate_score if hate_score > 0 else (offensive_score * 0.6)
    severe_toxic = hate_score * 0.7 if "racial" in hate_categories or "violence" in hate_categories else 0.0
    obscene = offensive_score * 0.8
    threat = 0.9 if "threat" in hate_categories else (hate_score * 0.3)
    insult = offensive_score * 0.9 if offensive_score > 0.5 else offensive_score
    identity_hate = hate_score * 0.85 if any(c in hate_categories for c in ["racial", "religious", "homophobic"]) else 0.0

    scores = {
        "toxic": round(toxic, 4),
        "severe_toxic": round(severe_toxic, 4),
        "obscene": round(obscene, 4),
        "threat": round(threat, 4),
        "insult": round(insult, 4),
        "identity_hate": round(identity_hate, 4),
    }

    # Determine label
    if hate_score >= 0.8 or identity_hate >= 0.7 or threat >= 0.8:
        label = "hate_speech"
        is_hate = True
        confidence = max(hate_score, identity_hate, threat)
    elif offensive_score >= 0.6 or toxic >= 0.5:
        label = "offensive"
        is_hate = True
        confidence = max(offensive_score, toxic)
    else:
        label = "neutral"
        is_hate = False
        confidence = 1.0 - max(scores.values())

    processing_time = (time.time() - start_time) * 1000

    return {
        "is_hate_speech": is_hate,
        "confidence": round(float(confidence), 4),
        "label": label,
        "scores": scores,
        "processing_time_ms": round(processing_time, 2),
    }
