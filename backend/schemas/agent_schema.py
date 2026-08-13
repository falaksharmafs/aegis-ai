from datetime import datetime
from typing import Optional, Any
from pydantic import BaseModel, ConfigDict


class AgentStatusOut(BaseModel):
    name: str
    display_name: str
    description: str
    status: str  # idle | running | error
    last_run: Optional[datetime] = None


class AgentLogOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    incident_id: Optional[int]
    agent_name: str
    action: str
    input_data: Optional[Any]
    output_data: Optional[Any]
    status: str
    created_at: datetime
