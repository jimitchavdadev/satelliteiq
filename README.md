# SatelliteIQ: Satellite Imagery Intelligence

Satellite imagery catalog, spectral index processor (NDVI / NDBI / change detection), and land-use classification review platform.

## Stack
- **Backend**: FastAPI, Python, NumPy, psycopg (PostgreSQL)
- **Frontend**: React 19, Vite, TypeScript
- **Testing**: Pytest, Playwright

## Local Setup
1. Start PostgreSQL:
   ```bash
   docker compose -f docker-compose.yml -f docker-compose.host.yml up -d
   ```
2. Install backend dependencies and start API:
   ```bash
   python3 -m venv .venv && source .venv/bin/activate
   pip install -r backend/requirements.txt
   uvicorn app.main:app --app-dir backend --host 127.0.0.1 --port 14904
   ```
3. Install frontend dependencies and start UI:
   ```bash
   cd frontend && npm install && npm run dev
   ```
