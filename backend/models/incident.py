from sqlalchemy import Column, Integer, String, Text, Float, DateTime, ForeignKey, func
from sqlalchemy.orm import relationship

from database import Base


class Incident(Base):
    __tablename__ = "incidents"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=True)
    incident_type = Column(String(30), nullable=False)  # fire | flood | collapse | medical | other
    severity = Column(String(20), default="medium", nullable=False)  # low | medium | high | critical
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    image_url = Column(String(500), nullable=True)
    status = Column(String(20), default="reported", nullable=False)  # reported | analyzing | active | resolved
    reported_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    reporter = relationship("User", back_populates="incidents")
    alerts = relationship("Alert", back_populates="incident")
    reports = relationship("Report", back_populates="incident")
    agent_logs = relationship("AgentLog", back_populates="incident")
