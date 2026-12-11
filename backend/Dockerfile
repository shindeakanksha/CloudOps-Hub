# ---------- Stage 1: build the Python packages ----------
FROM python:3.13-slim AS builder

WORKDIR /build
RUN python -m venv /opt/venv
ENV PATH="/opt/venv/bin:$PATH"

# Copy requirements first, so this layer is cached until requirements change.
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt


# ---------- Stage 2: the final, small image ----------
FROM python:3.13-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PATH="/opt/venv/bin:$PATH"

# Run as a normal user, not root.
RUN useradd --system --uid 10001 --no-create-home app

# Install the latest Debian security patches. The base image can lag behind.
RUN apt-get update \
    && apt-get upgrade -y --no-install-recommends \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY --from=builder /opt/venv /opt/venv

# The running app does not need pip. Removing it deletes pip's bundled libraries
# (and their vulnerabilities) and means nobody can install packages in the container.
RUN /opt/venv/bin/python -m pip uninstall -y pip \
    && /usr/local/bin/python -m pip uninstall -y pip setuptools wheel

COPY --chown=app:app . .

# Folder for collected static files (shared with Nginx through a volume).
RUN mkdir -p /app/staticfiles && chown app:app /app/staticfiles

USER app
EXPOSE 8000

# Uses the liveness endpoint, which does not need the database.
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/api/live/', timeout=3)"

CMD ["gunicorn", "config.wsgi:application", "-c", "gunicorn.conf.py"]