# Live forecasting service. Build context: services/forecast-api/ (see docker-compose.yml).
# Models, explainability artifacts and the dataset are mounted read-only at run time (not baked into the image).
FROM python:3.12-slim
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 \
    MODELS_DIR=/srv/forecasting/models \
    GLOBAL_EXPLAIN_PATH=/srv/forecasting/explainability/global_explanations.json \
    DATA_DIR=/srv/data/raw
RUN apt-get update && apt-get install -y --no-install-recommends libgomp1 curl && rm -rf /var/lib/apt/lists/*
WORKDIR /srv/forecast_api
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY main.py engine.py db.py forecast_lib.py explain_lib.py ./
RUN useradd --create-home --uid 10001 app && mkdir -p /srv/cache && chown -R app /srv/forecast_api /srv/cache
USER app
EXPOSE 8010
HEALTHCHECK --interval=15s --timeout=5s --start-period=60s --retries=10 CMD curl -fs http://localhost:8010/health || exit 1
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8010"]
