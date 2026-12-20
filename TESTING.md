# Testing — SatelliteIQ

## Backend (Pytest)
- `backend/tests/test_satelliteiq.py`:
  - `test_spectral_ndvi_ndbi_classification`: PASSED
  - `test_satelliteiq_api_process_and_verify`: PASSED
- Result: **2 passed** against live PostgreSQL (`127.0.0.1:16304`).

## End-to-End (Playwright)
- `frontend/e2e/satelliteiq.spec.ts`:
  - `SatelliteIQ processes tile and classifies land-use change`: PASSED
- Result: **1 passed** against live Uvicorn (`14904`) + Vite preview (`13904`).
