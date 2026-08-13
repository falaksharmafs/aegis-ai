from agents.gemini_client import generate_text
from agents.state import AgentState

REPORT_PROMPT = """You are the Communication Agent in a disaster-response AI system.
Write a concise, professional incident report for emergency responders based on:

Title: {title}
Type: {incident_type} | Severity: {severity}
Location: {latitude}, {longitude}
Description: {description}
Hazards detected: {hazards}
Weather risk: {weather_risk}
Resource availability: {resource_availability}
Rescue plan:
{plan_lines}

Write 2-4 short paragraphs: a situation summary, a hazard/risk assessment, and
recommended actions. Plain text only, no markdown headers or bullet symbols."""


def _fallback_full_report(state: AgentState) -> str:
    plan_lines = "\n".join(f"{i + 1}. {step['action']}" for i, step in enumerate(state.get("plan", [])))
    return (
        f"Incident Report - #{state['incident_id']}\n"
        f"Title: {state['title']}\n"
        f"Type: {state['incident_type']} | Severity: {state.get('severity', 'medium')} | Status: active\n"
        f"Location: {state['latitude']}, {state['longitude']}\n\n"
        f"Description:\n{state.get('description') or 'No description provided.'}\n\n"
        f"Recommended Response Plan:\n{plan_lines}"
    )


def _summary(state: AgentState) -> str:
    return (
        f"{state['incident_type'].title()} incident ({state.get('severity', 'medium')} severity) "
        f"at ({state['latitude']}, {state['longitude']})."
    )


def run(state: AgentState) -> AgentState:
    plan_lines = "\n".join(f"- {step['action']}" for step in state.get("plan", []))

    raw = generate_text(
        REPORT_PROMPT.format(
            title=state["title"],
            incident_type=state["incident_type"],
            severity=state.get("severity", "medium"),
            latitude=state["latitude"],
            longitude=state["longitude"],
            description=state.get("description") or "N/A",
            hazards=", ".join(state.get("hazards_detected", [])) or "none reported",
            weather_risk=state.get("weather_risk", "unknown"),
            resource_availability=state.get("resource_availability", "unknown"),
            plan_lines=plan_lines or "No plan generated.",
        )
    )

    state["report_summary"] = _summary(state)
    state["report_full"] = raw if raw else _fallback_full_report(state)
    return state
