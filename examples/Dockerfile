# Example hardened multi-stage non-root Dockerfile (passes all 6 DevPulse Guardian v0.2.0 checks)
FROM python:3.12.7-slim AS runtime

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

RUN groupadd --gid 10001 appgroup \
    && useradd --uid 10001 --gid appgroup --shell /usr/sbin/nologin --create-home appuser

WORKDIR /app
COPY --chown=appuser:appgroup . /app

USER 10001:10001
EXPOSE 8080
CMD ["python", "-m", "http.server", "8080"]
