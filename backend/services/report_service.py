from sqlalchemy.orm import Session

from agents import graph as agent_graph
from models.report import Report
from services import incident_service


def generate_report(db: Session, incident_id: int) -> Report | None:
    incident = incident_service.get_incident(db, incident_id)
    if not incident:
        return None

    # Re-run the analysis pipeline so the report reflects current weather/
    # resource data, then layer the Communication Agent's narrative on top.
    state = agent_graph.run_analysis_pipeline(incident_service.to_agent_state(incident, db))
    state = agent_graph.run_communication_agent(state)

    incident_service.update_incident(db, incident.id, severity=state.get("severity", incident.severity), status="active")

    report = Report(
        incident_id=incident.id,
        summary=state["report_summary"],
        full_report=state["report_full"],
        generated_by="communication_agent",
    )
    db.add(report)
    db.commit()
    db.refresh(report)
    return report


def get_reports_for_incident(db: Session, incident_id: int) -> list[Report]:
    return db.query(Report).filter(Report.incident_id == incident_id).order_by(Report.created_at.desc()).all()
