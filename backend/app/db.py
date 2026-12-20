import os
from datetime import datetime, timezone
from sqlalchemy import Column, DateTime, Float, Integer, String, create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql+psycopg://satelliteiq:satelliteiq_dev_password@127.0.0.1:16304/satelliteiq",
)

engine = create_engine(DATABASE_URL, pool_pre_ping=True)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


class SatelliteTile(Base):
    __tablename__ = "satellite_tiles"

    id = Column(Integer, primary_key=True, index=True)
    tile_id = Column(String(64), nullable=False, index=True)
    region_name = Column(String(120), nullable=False)
    capture_date = Column(String(32), nullable=False)
    ndvi_mean = Column(Float, nullable=False)
    ndbi_mean = Column(Float, nullable=False)
    urban_change_pct = Column(Float, nullable=False)
    land_class = Column(String(48), nullable=False)
    review_status = Column(String(32), nullable=False, default="PENDING_REVIEW")
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))


def init_db() -> None:
    Base.metadata.create_all(bind=engine)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
