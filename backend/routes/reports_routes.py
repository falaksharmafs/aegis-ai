from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database import get_db
from core.dependencies import get_current_user
from schemas.report_schema import ReportCreateRequest, ReportOut
from services import report_service

router = APIRouter(tags=["Reports"])


@router.post("/report", response_model=ReportOut)
def create_report(
    request: ReportCreateRequest,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    report = report_service.generate_report(db, request.incident_id)
    if report is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Incident not found")
    return report


@router.get("/reports/{incident_id}", response_model=list[ReportOut])
def list_reports(
    incident_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return report_service.get_reports_for_incident(db, incident_id)
