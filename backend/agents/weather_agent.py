from agents.state import AgentState
from services import weather_service


def run(state: AgentState) -> AgentState:
    latest = weather_service.get_latest_weather(state["db"], limit=1)
    state["weather_risk"] = latest[0].flood_risk if latest else "unknown"
    return state
