from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from database import get_db
from core.dependencies import get_current_user
from models.agent_log import AgentLog
from schemas.agent_schema import AgentStatusOut, AgentLogOut

router = APIRouter(prefix="/agents", tags=["Agents"])

AGENT_REGISTRY = [
    {"name": "commander", "display_name": "Commander Agent", "description": "Coordinates every other agent"},
    {"name": "vision", "display_name": "Vision Agent", "description": "Analyzes disaster images for fire, flood, collapsed buildings, people, vehicles"},
    {"name": "weather", "display_name": "Weather Agent", "description": "Predicts rain, storms, and flood risk"},
    {"name": "planning", "display_name": "Planning Agent", "description": "Creates and ranks rescue plans"},
    {"name": "resource", "display_name": "Resource Agent", "description": "Tracks hospitals, ambulances, fire trucks, food, water, medical kits"},
    {"name": "communication", "display_name": "Communication Agent", "description": "Generates emergency alerts, rescue summaries, and reports"},
]


@router.get("", response_model=list[AgentStatusOut])
def get_agents_status(db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    statuses = []
    for agent in AGENT_REGISTRY:
        last_log = (
            db.query(AgentLog)
            .filter(AgentLog.agent_name == agent["name"])
            .order_by(AgentLog.created_at.desc())
            .first()
        )
        statuses.append(
            AgentStatusOut(
                name=agent["name"],
                display_name=agent["display_name"],
                description=agent["description"],
                status="error" if last_log and last_log.status == "error" else "idle",
                last_run=last_log.created_at if last_log else None,
            )
        )
    return statuses


@router.get("/logs", response_model=list[AgentLogOut])
def get_agent_logs(limit: int = 50, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    return db.query(AgentLog).order_by(AgentLog.created_at.desc()).limit(limit).all()
