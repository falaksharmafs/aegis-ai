from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from config import settings
from database import Base, engine
import models  # noqa: F401 - registers all models on Base before create_all
from routes import (
    auth_routes,
    alerts_routes,
    weather_routes,
    agents_routes,
    resources_routes,
    hospitals_routes,
    map_routes,
    analysis_routes,
    reports_routes,
)

app = FastAPI(title="AEGIS AI", description="AI-Powered Disaster Intelligence and Emergency Response System")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_ORIGIN],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/static", StaticFiles(directory="static"), name="static")

app.include_router(auth_routes.router)
app.include_router(alerts_routes.router)
app.include_router(weather_routes.router)
app.include_router(agents_routes.router)
app.include_router(resources_routes.router)
app.include_router(hospitals_routes.router)
app.include_router(map_routes.router)
app.include_router(analysis_routes.router)
app.include_router(reports_routes.router)


@app.on_event("startup")
def on_startup():
    Base.metadata.create_all(bind=engine)


@app.get("/")
def root():
    return {"status": "ok", "service": "AEGIS AI backend"}
