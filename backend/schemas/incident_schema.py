from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, ConfigDict


class IncidentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    description: Optional[str]
    incident_type: str
    severity: str
    latitude: float
    longitude: float
    image_url: Optional[str]
    status: str
    reported_by: Optional[int]
    created_at: datetime
    updated_at: datetime


class AnalyzeRequest(BaseModel):
    title: str
    description: Optional[str] = None
    incident_type: str = "other"  # fire | flood | collapse | medical | other
    latitude: float
    longitude: float
    image_url: Optional[str] = None


class PlanStep(BaseModel):
    priority: int
    action: str
    assigned_resource: Optional[str] = None


class AnalyzeResponse(BaseModel):
    incident: IncidentOut
    hazards_detected: List[str]
    weather_risk: str
    resource_availability: str
    plan: List[PlanStep]


class GeneratePlanRequest(BaseModel):
    incident_id: int


class GeneratePlanResponse(BaseModel):
    incident_id: int
    plan: List[PlanStep]
