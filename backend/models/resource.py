from sqlalchemy import Column, Integer, String, Float, DateTime, func

from database import Base


class Resource(Base):
    __tablename__ = "resources"

    id = Column(Integer, primary_key=True, index=True)
    resource_type = Column(String(30), nullable=False)  # ambulance | fire_truck | food | water | medical_kit
    name = Column(String(150), nullable=False)
    quantity = Column(Integer, default=0, nullable=False)
    status = Column(String(20), default="available", nullable=False)  # available | deployed | depleted
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
