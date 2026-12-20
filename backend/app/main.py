from contextlib import asynccontextmanager
from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sqlalchemy import desc
from sqlalchemy.orm import Session

from .db import SatelliteTile, SessionLocal, get_db, init_db
from .imagery import compute_spectral_indices, generate_synthetic_tile


def _seed_if_empty(db: Session) -> None:
    if db.query(SatelliteTile).count() > 0:
        return
    r1, n1, s1 = generate_synthetic_tile("forest")
    idx1 = compute_spectral_indices(r1, n1, s1)
    r2, n2, s2 = generate_synthetic_tile("urban_growth")
    idx2 = compute_spectral_indices(r2, n2, s2)

    db.add_all(
        [
            SatelliteTile(tile_id="S2A-T32TQM-01", region_name="Western Watershed", capture_date="2026-10-01", review_status="VERIFIED", **idx1),
            SatelliteTile(tile_id="S2A-T32TQM-02", region_name="Metro East Corridor", capture_date="2026-12-15", review_status="PENDING_REVIEW", **idx2),
        ]
    )
    db.commit()


@asynccontextmanager
async def lifespan(_: FastAPI):
    init_db()
    db = SessionLocal()
    try:
        _seed_if_empty(db)
    finally:
        db.close()
    yield


app = FastAPI(title="SatelliteIQ API", version="1.0.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class TileProcessRequest(BaseModel):
    tile_id: str = Field(default="S2B-T18TWL-09")
    region_name: str = Field(default="Northern Peri-Urban Belt")
    capture_date: str = Field(default="2026-12-20")
    mode: str = Field(default="urban_growth")


@app.get("/api/health")
def health(db: Session = Depends(get_db)):
    return {"status": "ok", "service": "satelliteiq-api", "tiles": db.query(SatelliteTile).count()}


@app.get("/api/imagery/overview")
def overview(db: Session = Depends(get_db)):
    tiles = db.query(SatelliteTile).order_by(desc(SatelliteTile.id)).limit(30).all()
    return {
        "metrics": {
            "total_tiles": len(tiles),
            "urban_expansion_alerts": sum(1 for t in tiles if t.land_class == "URBAN_EXPANSION"),
            "avg_ndvi": round(sum(t.ndvi_mean for t in tiles) / max(1, len(tiles)), 3),
        },
        "tiles": [
            {
                "id": t.id,
                "tile_id": t.tile_id,
                "region_name": t.region_name,
                "capture_date": t.capture_date,
                "ndvi_mean": t.ndvi_mean,
                "ndbi_mean": t.ndbi_mean,
                "urban_change_pct": t.urban_change_pct,
                "land_class": t.land_class,
                "review_status": t.review_status,
            }
            for t in tiles
        ],
    }


@app.post("/api/imagery/process")
def process_tile(req: TileProcessRequest, db: Session = Depends(get_db)):
    r, n, s = generate_synthetic_tile(req.mode)
    idx = compute_spectral_indices(r, n, s)
    tile = SatelliteTile(
        tile_id=req.tile_id,
        region_name=req.region_name,
        capture_date=req.capture_date,
        review_status="PENDING_REVIEW",
        **idx,
    )
    db.add(tile)
    db.commit()
    db.refresh(tile)
    return {"id": tile.id, **idx}


@app.post("/api/imagery/tiles/{tile_db_id}/verify")
def verify_tile(tile_db_id: int, db: Session = Depends(get_db)):
    t = db.query(SatelliteTile).filter(SatelliteTile.id == tile_db_id).first()
    if not t:
        return {"verified": False}
    t.review_status = "VERIFIED"
    db.commit()
    return {"verified": True, "id": t.id}
