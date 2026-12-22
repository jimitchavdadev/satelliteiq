# Remediation Report — SatelliteIQ (R04)

1. Added `mixed` spectral mode and strict mode validation in `backend/app/imagery.py`.
2. Fixed `verify_tile` 404 handling, full-table `overview` KPIs, CORS configuration, `TileProcessRequest` validation, and added `DELETE /api/imagery/tiles/{tile_db_id}` and `?land_class=` filtering in `backend/app/main.py`.
3. Updated `frontend/src/App.tsx`, `index.html`, and added `src/vite-env.d.ts` with error alerts, editable capture date, land-class filter, delete action, responsive CSS, and SVG favicon.
4. Added `backend/pytest.ini` and expanded `test_satelliteiq.py` (2/2 passed) and `satelliteiq.spec.ts` (1/1 passed).
