from agents.state import AgentState


def run(state: AgentState) -> AgentState:
    """Entry point of the pipeline. Normalizes the incoming state; the
    presence of image_url is what determines whether the Vision Agent has
    real imagery to analyze or falls back to type-based hazard defaults."""
    state.setdefault("description", None)
    state.setdefault("image_url", None)
    return state
