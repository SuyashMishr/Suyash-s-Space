"""Small, extractive portfolio assistant for memory-constrained deployments."""
import math
import os
import re
import secrets
from collections import Counter

from fastapi import FastAPI, Header, HTTPException
from pydantic import BaseModel, Field

app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)


class Document(BaseModel):
    topic: str = Field(max_length=500)
    answer: str = Field(max_length=5000)


class Question(BaseModel):
    message: str = Field(min_length=1, max_length=500)
    documents: list[Document] = Field(min_length=1, max_length=100)


def tokens(text):
    ignore = set("a an the and or is are he his him she you your what which who does do can tell me about how where of in to for with has s".split())
    return {word for word in re.findall(r"[a-z0-9]+", text.lower()) if word not in ignore}


def retrieve(question):
    docs = question.documents
    query = tokens(question.message)
    terms = [(tokens(doc.topic), tokens(doc.answer)) for doc in docs]
    counts = Counter(t for title, body in terms for t in title | body)

    def score(pair):
        title, body = pair
        return sum(math.log(1 + len(docs) / counts[t]) * (4 if t in title else 1)
                   for t in query & (title | body))

    scores = list(map(score, terms))
    best = scores.index(max(scores))
    if not scores[best] and query and not query & {'hello', 'hi', 'hey', 'introduce', 'yourself'}:
        return 'I can help with Suyash’s background, skills, education, personal projects or contact information. Which interests you?'
    return docs[best].answer


@app.get('/health')
def health():
    return {'status': 'healthy', 'engine': 'portfolio-retrieval'}


@app.post('/chat')
def chat(request: Question, x_api_key: str = Header(default='')):
    key = os.getenv('AI_SERVICE_API_KEY')
    if not key or not secrets.compare_digest(key.encode(), x_api_key.encode()):
        raise HTTPException(status_code=401)
    return {'response': retrieve(request)}
