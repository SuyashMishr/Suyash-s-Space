FROM python:3.11-slim
WORKDIR /app
COPY requirements-simple.txt .
RUN pip install --no-cache-dir -r requirements-simple.txt && useradd --create-home portfolio
COPY retrieval.py .
USER portfolio
ENV PORT=8000
EXPOSE 8000
HEALTHCHECK --interval=60s --timeout=5s CMD python -c "import os, urllib.request; urllib.request.urlopen('http://localhost:'+os.environ['PORT']+'/health', timeout=4)"
CMD ["sh", "-c", "exec uvicorn retrieval:app --host 0.0.0.0 --port \"$PORT\""]
