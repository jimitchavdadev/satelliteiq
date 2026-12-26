# SatelliteIQ — Satellite Imagery Intelligence

[![Python 3.12+](https://img.shields.io/badge/Python-3.12%2B-3776AB?logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115%2B-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![PostgreSQL 16](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org/)

**SatelliteIQ** (`R04`) is a spectral imagery catalogue and land-use classification review platform. It computes **NDVI** (Normalized Difference Vegetation Index) and **NDBI** (Normalized Difference Built-up Index) across Red, NIR, and SWIR bands using NumPy, classifies land-use change (`DENSE_VEGETATION`, `URBAN_EXPANSION`, `MIXED_PERIURBAN`), and provides a React 19 analyst review workflow backed by FastAPI and PostgreSQL.

---

## Table of Contents

- [Problem & Value Proposition](#problem--value-proposition)
- [Key Capabilities](#key-capabilities)
- [Application Screenshots](#application-screenshots)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Major Workflows](#major-workflows)
- [Database & Data Model](#database--data-model)
- [API Overview](#api-overview)
- [Directory Structure](#directory-structure)
- [Local Setup & Running](#local-setup--running)
- [Automated Testing & Verification](#automated-testing--verification)
- [Known Limitations & Roadmap](#known-limitations--roadmap)
- [Documentation Index](#documentation-index)

---

## Problem & Value Proposition

Environmental and urban-planning teams need consistent spectral index calculations and an auditable human-in-the-loop verification queue for flagged land-use changes. SatelliteIQ provides:

- **Deterministic Spectral Indexing**: Computes pixel-wise NDVI and NDBI, urban change percentage against baseline NDBI, and rule-based land-use classification.
- **Analyst Verification & Filtering**: Tracks `PENDING_REVIEW` vs. `VERIFIED` tiles, filters by land-use class, and supports full-table KPI aggregation.

---

## Key Capabilities

| Capability | Implementation |
|---|---|
| **Spectral Tile Processing** | `POST /api/imagery/process`: NumPy NDVI/NDBI calculation over 32x32 Red/NIR/SWIR arrays (`urban_growth`, `forest`, `mixed` modes) |
| **Catalogue & Land-Class Filter** | `GET /api/imagery/overview`: Full-table tile count, urban alert count, mean NDVI, and `?land_class=` filter |
| **Human-in-the-Loop Verification** | `POST /api/imagery/tiles/{id}/verify`: Transitions `PENDING_REVIEW` -> `VERIFIED` (`404` if missing) |
| **Tile Deletion** | `DELETE /api/imagery/tiles/{id}` with `404` on missing records |

---

## Application Screenshots

Captured from the live React 19 + FastAPI + PostgreSQL 16 application during Playwright E2E verification.

### Desktop Dashboard & Tile Review Workflow
![SatelliteIQ Desktop Dashboard](docs/assets/screenshots/dashboard.png)

### Responsive Mobile Layout (`375x812`)
![SatelliteIQ Mobile Dashboard](docs/assets/screenshots/mobile-dashboard.png)

| Screenshot | Demonstrated State | E2E Verification |
|---|---|---|
| `dashboard.png` | Full-table KPI cards, imagery catalogue, `Verify` button, land-class filter, and spectral processing form | Tile process + verify workflow |
| `mobile-dashboard.png` | Single-column responsive layout with zero horizontal overflow at `375x812` | Mobile viewport overflow assertion |

---

## Technology Stack

- **Backend**: Python 3.12+, FastAPI, Uvicorn, SQLAlchemy 2.0, `psycopg[binary]`, NumPy, Pydantic v2
- **Frontend**: React 19, TypeScript, Vite
- **Database**: PostgreSQL 16
- **Testing**: Pytest, Playwright

---

## System Architecture

```mermaid
flowchart LR
    UI["React 19 + TypeScript UI<br/>(App.tsx)"]
    API["FastAPI (/api/imagery/*)<br/>Pydantic Validation · SQL Aggregation"]
    SPEC["Spectral Processor<br/>NumPy NDVI / NDBI · Land-Use Rules"]
    DB[("PostgreSQL 16<br/>satellite_tiles")]

    UI -->|REST JSON| API
    API --> SPEC
    API --> DB
```

---

## Major Workflows

1. **Startup Seeding**: On first startup, `lifespan` creates `satellite_tiles` and seeds a `VERIFIED` forest tile (`S2A-T32TQM-01`) and a `PENDING_REVIEW` urban-growth tile (`S2A-T32TQM-02`).
2. **Process Tile**: Submit Tile ID, Region, Capture Date (`YYYY-MM-DD`), and Spectral Mode (`urban_growth`, `forest`, `mixed`). Backend computes NDVI/NDBI and stores the new tile as `PENDING_REVIEW`.
3. **Filter, Verify & Delete**: Filter the catalogue by `land_class`, click `Verify` to mark a tile `VERIFIED`, or delete a tile.

---

## Database & Data Model

- **`satellite_tiles`**: `id` (PK), `tile_id` (indexed), `region_name`, `capture_date`, `ndvi_mean`, `ndbi_mean`, `urban_change_pct`, `land_class`, `review_status`, `created_at`.

---

## API Overview

| Method & Path | Description |
|---|---|
| `GET /api/health` | Service health & tile count |
| `GET /api/imagery/overview` | Tile catalogue (up to 50 recent rows, `?land_class=` filter) + full-table KPIs |
| `POST /api/imagery/process` | Process spectral tile (`201` / `422`) |
| `POST /api/imagery/tiles/{tile_db_id}/verify` | Mark tile `VERIFIED` (`200` / `404`) |
| `DELETE /api/imagery/tiles/{tile_db_id}` | Delete tile (`200` / `404`) |

---

## Directory Structure

```text
satelliteiq/
├── backend/
│   ├── app/
│   │   ├── db.py           # SQLAlchemy engine & SatelliteTile model
│   │   ├── imagery.py      # NDVI/NDBI & synthetic band generator
│   │   └── main.py         # FastAPI app, seeding, REST endpoints
│   ├── tests/test_satelliteiq.py
│   ├── pytest.ini
│   └── requirements.txt
├── frontend/
│   ├── e2e/satelliteiq.spec.ts
│   └── src/
│       ├── App.tsx
│       ├── main.tsx
│       └── vite-env.d.ts
├── docs/
├── docker-compose.yml
└── docker-compose.host.yml
```

---

## Local Setup & Running

1. **Start PostgreSQL**:
   ```bash
   cp .env.example .env
   docker compose -f docker-compose.yml -f docker-compose.host.yml up -d
   ```
2. **Start Backend (`http://127.0.0.1:14904`)**:
   ```bash
   python3 -m venv .venv
   .venv/bin/pip install -r backend/requirements.txt
   set -a && source .env && set +a
   .venv/bin/uvicorn app.main:app --app-dir backend --host 127.0.0.1 --port 14904
   ```
3. **Build & Run Frontend (`http://127.0.0.1:13904`)**:
   ```bash
   cd frontend && npm install && npm run build && npm run preview -- --port 13904 --host 127.0.0.1
   ```

---

## Automated Testing & Verification

```bash
cd backend && ../.venv/bin/pytest -v
cd frontend && npx playwright test
```

| Suite | Result | Scope |
|---|---|---|
| Backend Pytest | **2/2 passed** | NDVI/NDBI classification (`forest`, `urban_growth`, `mixed`), API process/verify/delete/`404`/`422` |
| TypeScript & Build | **Passed** | `tsc --noEmit && vite build` clean |
| Playwright E2E | **1/1 passed** | Tile processing, verification, and mobile `375x812` overflow check |

---

## Known Limitations & Roadmap

- **Known Limitations**:
  - Uses synthetic 32x32 spectral arrays; `rasterio` is declared in `requirements.txt` for future GeoTIFF ingestion but is not yet wired to a file upload endpoint.
  - Open single-tenant demo without authentication or rate limiting.
- **Roadmap**:
  - Add GeoTIFF multipart upload via `rasterio`, JWT authentication, and Alembic migrations.

---

## Documentation Index

- [PROJECT_STATUS.md](PROJECT_STATUS.md) · [TESTING.md](TESTING.md)
- [Audit Report](docs/AUDIT_REPORT.md) · [Feature Verification Matrix](docs/FEATURE_VERIFICATION_MATRIX.md) · [Defect Register](docs/DEFECT_REGISTER.md)
- [E2E Test Report](docs/E2E_TEST_REPORT.md) · [Security Audit](docs/SECURITY_AUDIT.md) · [Final Quality Report](docs/FINAL_QUALITY_REPORT.md)

## License

Copyright 2026 Jimit Chavda. Licensed under the [Apache License, Version 2.0](LICENSE).
