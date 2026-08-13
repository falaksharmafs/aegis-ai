from sqlalchemy import Column, Integer, String, Float, DateTime, func

from database import Base


class Hospital(Base):
    __tablename__ = "hospitals"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), nullable=False)
    address = Column(String(300), nullable=True)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    total_beds = Column(Integer, default=0, nullable=False)
    available_beds = Column(Integer, default=0, nullable=False)
    contact_number = Column(String(30), nullable=True)
    specialties = Column(String(300), nullable=True)  # comma-separated, e.g. "trauma,burns,icu"
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
