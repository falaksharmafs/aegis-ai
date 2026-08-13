from agents.gemini_client import analyze_image
from agents.state import AgentState

# Fallback used when there's no image, or Gemini is unavailable/fails.
HAZARDS_BY_TYPE = {
    "fire": ["fire", "smoke"],
    "flood": ["flooding", "water contamination"],
    "collapse": ["structural collapse", "debris"],
    "medical": ["injured people"],
    "other": ["unassessed hazard"],
}

VISION_PROMPT = (
    "You are a disaster-response vision system. Look at this image and list the "
    "hazards visible, choosing only from: fire, smoke, flood, collapsed building, "
    "debris, people, vehicles. Reply with a comma-separated list only, no other text."
)


def run(state: AgentState) -> AgentState:
    hazards = None
    image_url = state.get("image_url")

    if image_url:
        result = analyze_image(image_url, VISION_PROMPT)
        if result:
            hazards = [h.strip().lower() for h in result.split(",") if h.strip()]

    if not hazards:
        hazards = HAZARDS_BY_TYPE.get(state["incident_type"], HAZARDS_BY_TYPE["other"])

    state["hazards_detected"] = hazards
    return state
