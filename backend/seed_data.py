"""Populates demo data so the dashboard/map aren't empty on first run.
Run with: python seed_data.py
"""
from database import Base, engine, SessionLocal
import models  # noqa: F401
from models.hospital import Hospital
from models.resource import Resource
from models.weather import Weather
from models.alert import Alert

Base.metadata.create_all(bind=engine)
db = SessionLocal()

try:
    if db.query(Hospital).count() == 0:
        db.add_all([
            Hospital(name="City General Hospital", address="MG Road, Bengaluru", latitude=12.9716, longitude=77.5946,
                      total_beds=200, available_beds=45, contact_number="+91-80-1234-5678", specialties="trauma,icu,burns"),
            Hospital(name="St. Mary's Medical Center", address="Indiranagar, Bengaluru", latitude=12.9784, longitude=77.6408,
                      total_beds=150, available_beds=12, contact_number="+91-80-8765-4321", specialties="trauma,pediatrics"),
            Hospital(name="Riverside Community Hospital", address="Whitefield, Bengaluru", latitude=12.9698, longitude=77.7500,
                      total_beds=100, available_beds=78, contact_number="+91-80-2468-1357", specialties="icu,general"),
        ])

    if db.query(Resource).count() == 0:
        db.add_all([
            Resource(resource_type="ambulance", name="Ambulance Unit 1", quantity=1, status="available", latitude=12.9716, longitude=77.5946),
            Resource(resource_type="ambulance", name="Ambulance Unit 2", quantity=1, status="deployed", latitude=12.9784, longitude=77.6408),
            Resource(resource_type="fire_truck", name="Fire Truck Alpha", quantity=1, status="available", latitude=12.9698, longitude=77.7500),
            Resource(resource_type="fire_truck", name="Fire Truck Bravo", quantity=1, status="available", latitude=12.9611, longitude=77.6387),
            Resource(resource_type="medical_kit", name="Field Medical Kits", quantity=50, status="available"),
            Resource(resource_type="food", name="Emergency Food Rations", quantity=500, status="available"),
            Resource(resource_type="water", name="Bottled Water (crates)", quantity=300, status="available"),
        ])

    if db.query(Weather).count() == 0:
        db.add(Weather(
            location="Bengaluru", latitude=12.9716, longitude=77.5946,
            temperature=27.5, humidity=78, rainfall_mm=12.4, wind_speed_kmh=18.2,
            condition="Rain", flood_risk="medium",
        ))

    if db.query(Alert).count() == 0:
        db.add(Alert(
            title="Flash Flood Warning", description="Heavy rainfall expected in low-lying areas over the next 6 hours.",
            alert_type="flood", severity="high", latitude=12.9716, longitude=77.5946,
        ))

    db.commit()
    print("Seed data inserted.")
finally:
    db.close()
