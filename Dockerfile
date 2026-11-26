FROM node:22-bookworm-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    NEXT_TELEMETRY_DISABLED=1 \
    DEMO_SEED_ON_EMPTY=true \
    JOB_PORTAL_API_URL=http://127.0.0.1:8000/api/v1

RUN apt-get update \
    && apt-get install -y --no-install-recommends python3 python3-venv \
    && rm -rf /var/lib/apt/lists/* \
    && python3 -m venv /opt/venv

WORKDIR /srv

COPY back_end/requirements.txt back_end/requirements.txt
RUN /opt/venv/bin/pip install --no-cache-dir -r back_end/requirements.txt

COPY front_end/package.json front_end/package-lock.json front_end/
WORKDIR /srv/front_end
RUN npm ci --no-audit --no-fund

WORKDIR /srv
COPY back_end/ back_end/
COPY front_end/ front_end/
COPY start-render.sh start-render.sh
RUN chmod +x /srv/start-render.sh

WORKDIR /srv/front_end
RUN npm run build

EXPOSE 10000
CMD ["/srv/start-render.sh"]
