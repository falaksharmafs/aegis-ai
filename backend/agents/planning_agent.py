import json

from agents.gemini_client import generate_text
from agents.state import AgentState

# Fallback used when Gemini is unavailable/fails, or returns unusable output.
PLAN_TEMPLATES = {
    "fire": [
        "Deploy fire trucks to contain the blaze",
        "Evacuate residents within a 500m radius",
        "Set up a medical triage point nearby",
    ],
    "flood": [
        "Deploy rescue boats to strand areas",
        "Open the nearest designated shelter",
        "Distribute clean water and food supplies",
    ],
    "collapse": [
        "Dispatch search and rescue team with detection equipment",
        "Secure the perimeter to prevent further collapse",
        "Stage ambulances for immediate casualty transport",
    ],
    "medical": [
        "Dispatch ambulance to the reported location",
        "Alert nearest hospital to prepare for incoming patients",
    ],
    "other": [
        "Dispatch a response team to assess the situation on-site",
    ],
}

PLAN_PROMPT = """You are the Planning Agent in a disaster-response AI system.
Incident type: {incident_type}
Hazards detected: {hazards}
Weather risk: {weather_risk}
Resource availability: {resource_availability}

Produce a ranked rescue action plan of 3-5 short, concrete steps a response
team should take right now, ordered by priority (most urgent first).
Reply with a JSON array of strings only, e.g. ["step one", "step two"]. No prose, no markdown."""


def _fallback_actions(incident_type: str) -> list[str]:
    return PLAN_TEMPLATES.get(incident_type, PLAN_TEMPLATES["other"])


def _severity_from(weather_risk: str, resource_availability: str) -> str:
    if weather_risk == "high" or resource_availability == "critical":
        return "high"
    return "medium"


def _parse_plan_actions(raw: str) -> list[str] | None:
    cleaned = raw.strip().strip("`")
    if cleaned.lower().startswith("json"):
        cleaned = cleaned[4:].strip()
    try:
        parsed = json.loads(cleaned)
    except (json.JSONDecodeError, ValueError):
        return None
    if isinstance(parsed, list) and all(isinstance(item, str) and item.strip() for item in parsed):
        return parsed
    return None


def run(state: AgentState) -> AgentState:
    hazards = state.get("hazards_detected", [])
    weather_risk = state.get("weather_risk", "unknown")
    resource_availability = state.get("resource_availability", "unknown")
    incident_type = state["incident_type"]

    raw = generate_text(
        PLAN_PROMPT.format(
            incident_type=incident_type,
            hazards=", ".join(hazards) or "none reported",
            weather_risk=weather_risk,
            resource_availability=resource_availability,
        )
    )
    actions = _parse_plan_actions(raw) if raw else None
    if not actions:
        actions = _fallback_actions(incident_type)

    state["plan"] = [
        {"priority": i + 1, "action": action, "assigned_resource": None} for i, action in enumerate(actions)
    ]
    state["severity"] = _severity_from(weather_risk, resource_availability)
    return state
