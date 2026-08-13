from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database import get_db
from core.dependencies import get_current_user
from models.user import User
from schemas.incident_schema import (
    AnalyzeRequest,
    AnalyzeResponse,
    GeneratePlanRequest,
    GeneratePlanResponse,
    IncidentOut,
)
from services import analysis_service, incident_service

router = APIRouter(tags=["Analysis"])


# Not in the original API list, but required by the Dashboard's "Recent
# Incidents" widget — same gap as the earlier /hospitals addition.
@router.get("/incidents", response_model=list[IncidentOut])
def get_incidents(
    status_filter: Optional[str] = None,
    limit: int = 10,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return incident_service.list_incidents(db, status=status_filter, limit=limit)


@router.post("/analyze", response_model=AnalyzeResponse)
def analyze(
    request: AnalyzeRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return analysis_service.analyze_incident(db, request, reported_by=current_user.id)


@router.post("/generate-plan", response_model=GeneratePlanResponse)
def generate_plan(
    request: GeneratePlanRequest,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    plan = analysis_service.generate_plan_for_incident(db, request.incident_id)
    if plan is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Incident not found")
    return GeneratePlanResponse(incident_id=request.incident_id, plan=plan)
