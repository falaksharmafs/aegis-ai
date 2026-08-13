from typing import Optional

from sqlalchemy.orm import Session

from models.incident import Incident
from schemas.incident_schema import AnalyzeRequest


def to_agent_state(incident: Incident, db: Session) -> dict:
    """Builds the initial AgentState dict for the LangGraph pipeline from an
    Incident row. Shared by analysis_service (/analyze, /generate-plan) and
    report_service (/report) so both start from the same incident data."""
    return {
        "db": db,
        "incident_id": incident.id,
        "incident_type": incident.incident_type,
        "title": incident.title,
        "description": incident.description,
        "latitude": incident.latitude,
        "longitude": incident.longitude,
        "image_url": incident.image_url,
    }


def create_incident(db: Session, data: AnalyzeRequest, reported_by: Optional[int] = None) -> Incident:
    incident = Incident(
        title=data.title,
        description=data.description,
        incident_type=data.incident_type,
        latitude=data.latitude,
        longitude=data.longitude,
        image_url=data.image_url,
        severity="medium",
        status="analyzing",
        reported_by=reported_by,
    )
    db.add(incident)
    db.commit()
    db.refresh(incident)
    return incident


def get_incident(db: Session, incident_id: int) -> Optional[Incident]:
    return db.query(Incident).filter(Incident.id == incident_id).first()


def list_incidents(db: Session, status: Optional[str] = None, limit: int = 50) -> list[Incident]:
    query = db.query(Incident)
    if status:
        query = query.filter(Incident.status == status)
    return query.order_by(Incident.created_at.desc()).limit(limit).all()


def update_incident(db: Session, incident_id: int, **fields) -> Optional[Incident]:
    incident = get_incident(db, incident_id)
    if not incident:
        return None
    for key, value in fields.items():
        setattr(incident, key, value)
    db.commit()
    db.refresh(incident)
    return incident
