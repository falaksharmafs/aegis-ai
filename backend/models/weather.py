from sqlalchemy import Column, Integer, String, Float, DateTime, func

from database import Base


class Weather(Base):
    __tablename__ = "weather"

    id = Column(Integer, primary_key=True, index=True)
    location = Column(String(150), nullable=False)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    temperature = Column(Float, nullable=True)
    humidity = Column(Float, nullable=True)
    rainfall_mm = Column(Float, nullable=True)
    wind_speed_kmh = Column(Float, nullable=True)
    condition = Column(String(50), nullable=True)  # clear | rain | storm | etc.
    flood_risk = Column(String(20), default="low", nullable=False)  # low | medium | high
    recorded_at = Column(DateTime(timezone=True), server_default=func.now())
