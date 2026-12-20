# API and Integrations — SatelliteIQ: Satellite Imagery Intelligence (R04)

**Verification Status:** `IMPLEMENTED AND VERIFIED`

## 1. API Architecture
JSON-over-HTTP REST API serving the frontend application and automated test clients.

## 2. Detected Endpoints
- `GET /api/health`
- `GET /api/imagery/overview`
- `POST /api/imagery/process`
- `POST /api/imagery/tiles/{tile_db_id}/verify`

## 3. Validation & Error Responses
- Malformed JSON or missing required parameters return `400 Bad Request` or `422 Unprocessable Entity`.
- Missing resources return `404 Not Found`.
