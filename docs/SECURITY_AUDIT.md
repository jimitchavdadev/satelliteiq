# Security Audit — SatelliteIQ (R04)

- **SQL Injection**: Parameterized SQLAlchemy ORM queries.
- **Input Validation**: `TileProcessRequest` enforces `min_length`, `max_length`, ISO date regex, and `Literal` mode (`422`).
- **CORS**: Fixed invalid `allow_origins=["*"]` + `allow_credentials=True`; restricted to `CORS_ORIGINS` env var with `allow_credentials=False`.
- **Unresolved Risks**: No authentication/authorization layer or rate limiting (open single-tenant demo).
