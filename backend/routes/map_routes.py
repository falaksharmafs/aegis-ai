from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from database import get_db
from core.dependencies import get_current_user
from schemas.hospital_schema import HospitalOut
from schemas.resource_schema import ResourceOut
from schemas.incident_schema import IncidentOut
from services import hospital_service, resource_service, incident_service

router = APIRouter(prefix="/map", tags=["Map"])


@router.get("")
def get_map_data(db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    hospitals = hospital_service.get_all_hospitals(db)
    resources = resource_service.get_all_resources(db)
    incidents = incident_service.list_incidents(db, status="active")

    return {
        "hospitals": [HospitalOut.model_validate(h) for h in hospitals],
        "resources": [ResourceOut.model_validate(r) for r in resources],
        "incidents": [IncidentOut.model_validate(i) for i in incidents],
    }
