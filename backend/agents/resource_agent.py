from agents.state import AgentState
from models.resource import Resource

RESOURCE_BY_TYPE = {
    "fire": "fire_truck",
    "flood": "ambulance",
    "collapse": "medical_kit",
    "medical": "ambulance",
    "other": "medical_kit",
}


def run(state: AgentState) -> AgentState:
    db = state["db"]
    resource_type = RESOURCE_BY_TYPE.get(state["incident_type"], "medical_kit")
    available = (
        db.query(Resource)
        .filter(Resource.resource_type == resource_type, Resource.status == "available")
        .count()
    )

    if available == 0:
        state["resource_availability"] = "critical"
    elif available < 3:
        state["resource_availability"] = "limited"
    else:
        state["resource_availability"] = "sufficient"

    return state
