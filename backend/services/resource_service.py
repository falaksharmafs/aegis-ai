from typing import Optional

from sqlalchemy.orm import Session

from models.resource import Resource


def get_all_resources(db: Session, resource_type: Optional[str] = None, status: Optional[str] = None) -> list[Resource]:
    query = db.query(Resource)
    if resource_type:
        query = query.filter(Resource.resource_type == resource_type)
    if status:
        query = query.filter(Resource.status == status)
    return query.order_by(Resource.resource_type).all()


def update_resource_status(db: Session, resource_id: int, status: str) -> Optional[Resource]:
    resource = db.query(Resource).filter(Resource.id == resource_id).first()
    if not resource:
        return None
    resource.status = status
    db.commit()
    db.refresh(resource)
    return resource
