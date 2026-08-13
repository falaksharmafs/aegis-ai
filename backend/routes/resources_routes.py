from typing import Optional

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from database import get_db
from core.dependencies import get_current_user
from schemas.resource_schema import ResourceOut
from services import resource_service

router = APIRouter(prefix="/resources", tags=["Resources"])


@router.get("", response_model=list[ResourceOut])
def get_resources(
    resource_type: Optional[str] = None,
    status: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return resource_service.get_all_resources(db, resource_type=resource_type, status=status)
