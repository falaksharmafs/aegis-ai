from typing import Any, List, Optional, TypedDict


class PlanStepState(TypedDict):
    priority: int
    action: str
    assigned_resource: Optional[str]


class AgentState(TypedDict, total=False):
    db: Any  # SQLAlchemy Session — the graph runs synchronously in-process per request
    incident_id: int
    incident_type: str
    title: str
    description: Optional[str]
    latitude: float
    longitude: float
    image_url: Optional[str]

    hazards_detected: List[str]
    weather_risk: str
    resource_availability: str
    severity: str
    plan: List[PlanStepState]
    report_summary: str
    report_full: str
