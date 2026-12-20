# Business Logic and Workflows — SatelliteIQ: Satellite Imagery Intelligence (R04)

**Verification Status:** `IMPLEMENTED AND VERIFIED`

## 1. Core Domain Workflows
```mermaid
sequenceDiagram
    participant U as User
    participant FE as Frontend
    participant API as Backend API
    participant DB as Database
    U->>FE: Submit domain action / query
    FE->>API: HTTP Request (JSON)
    API->>API: Validate & compute domain rules
    API->>DB: Persist / Query state
    DB-->>API: Rows / Result
    API-->>FE: JSON Response
    FE-->>U: Updated UI state
```

## 2. Implemented Feature Summary
# Project Status — SatelliteIQ (R04)

- **Status**: COMPLETED
- **Category**: 12. Research & Scientific Computing
- **Directory**: `R/satelliteiq`

## Implemented & Verified
- PostgreSQL schema (`imagery_tiles`, `change_detections`) with automatic seed data and spatial metadata.
- Spectral index calculation module (`backend/app/imagery.py`) computing NDVI, NDBI, change delta, and land-use class (`Vegetation Gain`, `Urban Expansion`, `Vegetation Loss`, `Stable`).
- FastAPI REST endpoints (`/api/health`, `/api/imagery/overview`, `/api/imagery/process`, `/api/imagery/tiles/{id}/verify`).
- React + TypeScript UI (`frontend/src/App.tsx`) for inspecting tiles, processing spectral tiles, and verifying detections.
- Pytest suite (`2 passed`) and Playwright E2E test (`1 passed`).

