# Defect Register — SatelliteIQ (R04)

| ID | Description | Severity | Affected Feature | Root Cause | Fix | Verification | Status |
|---|---|---|---|---|---|---|---|
| SAT-01 | `verify_tile` returned `200 OK` on nonexistent tile ID | P1 — High | Tile Verification | Returned `{"verified": False}` instead of raising `404` | Raised `HTTPException(404)` | `test_satelliteiq_api_process_verify_delete_and_404` | Resolved |
| SAT-02 | `overview` KPIs computed over `.limit(30)` subset | P2 — Medium | Dashboard KPIs | `len(tiles)` after `.limit(30)` | Used SQL `count()` & `func.avg()` | `overview()` inspection | Resolved |
| SAT-03 | `mode` & string fields lacked validation; invalid mode silently ran `urban_growth` | P2 — Medium | Tile Processing | Unconstrained `str` fields in `TileProcessRequest` | Added `Literal` mode, `min_length`, date regex, `mixed` mode | `test_satelliteiq_api_process_verify_delete_and_404` | Resolved |
| SAT-04 | UI swallowed errors, hardcoded `capture_date`, lacked `<label>`, broke on mobile | P2 — Medium | Frontend UX | `if (res.ok)` ignored failures; fixed grid columns | Added `role="alert"`, date input, `<label>`, `@media` CSS, SVG favicon | `satelliteiq.spec.ts` | Resolved |
| SAT-05 | `PROJECT_STATUS.md` listed wrong table and class names | P3 — Low | Documentation | Stale doc from initial plan | Updated `PROJECT_STATUS.md` to match `satellite_tiles` & actual classes | File inspection | Resolved |
