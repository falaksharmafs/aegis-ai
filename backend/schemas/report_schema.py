from datetime import datetime
from pydantic import BaseModel, ConfigDict


class ReportCreateRequest(BaseModel):
    incident_id: int


class ReportOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    incident_id: int
    summary: str
    full_report: str
    generated_by: str
    created_at: datetime
