# Feature Verification Matrix — SatelliteIQ (R04)

| Feature | Requirement | UI | Backend | Database | Tests | Verification | Result | Evidence | Remediation |
|---|---|---|---|---|---|---|---|---|---|
| Imagery Overview & Filter | List tiles, full-table KPIs, filter by `land_class` | `App.tsx` | `GET /api/imagery/overview` | `satellite_tiles` | `test_satelliteiq.py` | Pytest + Playwright | Pass | `01-desktop.png` | Fixed full-table `count()` & `func.avg()`, added `?land_class=` |
| Spectral Tile Processing | Compute NDVI/NDBI & classify tile | `App.tsx` | `POST /api/imagery/process`, `imagery.py` | `satellite_tiles` | `test_satelliteiq.py` | Pytest + Playwright | Pass | `2/2` pytest; `1/1` E2E | Added `Literal` mode validation, `mixed` mode, capture date input |
| Tile Verification | Transition `PENDING_REVIEW` -> `VERIFIED`; 404 if missing | `App.tsx` | `POST /api/imagery/tiles/{id}/verify` | `satellite_tiles` | `test_satelliteiq.py`, `satelliteiq.spec.ts` | Pytest + Playwright | Pass | `1/1` E2E | Returned `404` on missing tile |
| Tile Deletion | Delete tile record; 404 if missing | `App.tsx` | `DELETE /api/imagery/tiles/{id}` | `satellite_tiles` | `test_satelliteiq.py` | Pytest | Pass | `2/2` pytest | Added endpoint & UI button |
| Error Handling & Mobile UI | Display API errors; 0 overflow at 375px | `App.tsx` | `main.py` | — | `satelliteiq.spec.ts` | Playwright | Pass | `02-mobile.png` | Added `role="alert"` & responsive CSS |
