# Technical Decisions — SatelliteIQ: Satellite Imagery Intelligence (R04)

**Verification Status:** `IMPLEMENTED AND VERIFIED`

## Recorded Architectural & Implementation Decisions
- Selected 12. Research & Scientific Computing stack (Verified: FastAPI+NumPy NDVI/NDBI+Postgres+React+Vite, Pytest 2/2, Playwright 1/1, 89M (<1GB)) for clean separation of concerns, reproducible local container setup, and automated verification.
- Local Docker networking uses `docker-compose.host.yml` alongside `docker-compose.yml` on hosts where bridge `veth` creation is restricted.
