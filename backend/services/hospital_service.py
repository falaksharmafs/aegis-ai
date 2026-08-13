from sqlalchemy.orm import Session

from models.hospital import Hospital


def get_all_hospitals(db: Session) -> list[Hospital]:
    return db.query(Hospital).order_by(Hospital.name).all()


def get_hospital(db: Session, hospital_id: int) -> Hospital | None:
    return db.query(Hospital).filter(Hospital.id == hospital_id).first()
