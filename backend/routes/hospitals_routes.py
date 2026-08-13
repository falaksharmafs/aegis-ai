from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from database import get_db
from core.dependencies import get_current_user
from schemas.hospital_schema import HospitalOut
from services import hospital_service

# Not in the original API list, but required by the Hospital Panel page —
# see Phase 4 scoping note.
router = APIRouter(prefix="/hospitals", tags=["Hospitals"])


@router.get("", response_model=list[HospitalOut])
def get_hospitals(db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    return hospital_service.get_all_hospitals(db)
