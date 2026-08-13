from sqlalchemy.orm import Session

from agents import graph as agent_graph
from schemas.incident_schema import AnalyzeRequest, AnalyzeResponse, PlanStep, IncidentOut
from services import incident_service


def analyze_incident(db: Session, data: AnalyzeRequest, reported_by: int | None = None) -> AnalyzeResponse:
    incident = incident_service.create_incident(db, data, reported_by=reported_by)

    result = agent_graph.run_analysis_pipeline(incident_service.to_agent_state(incident, db))

    incident_service.update_incident(db, incident.id, severity=result.get("severity", "medium"), status="active")
    db.refresh(incident)

    return AnalyzeResponse(
        incident=IncidentOut.model_validate(incident),
        hazards_detected=result.get("hazards_detected", []),
        weather_risk=result.get("weather_risk", "unknown"),
        resource_availability=result.get("resource_availability", "unknown"),
        plan=[PlanStep(**step) for step in result.get("plan", [])],
    )


def generate_plan_for_incident(db: Session, incident_id: int) -> list[PlanStep] | None:
    incident = incident_service.get_incident(db, incident_id)
    if not incident:
        return None
    result = agent_graph.run_analysis_pipeline(incident_service.to_agent_state(incident, db))
    return [PlanStep(**step) for step in result.get("plan", [])]
