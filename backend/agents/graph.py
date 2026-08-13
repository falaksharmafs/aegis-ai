from langgraph.graph import END, StateGraph

from agents import commander_agent, communication_agent, planning_agent, resource_agent, vision_agent, weather_agent
from agents.state import AgentState
from models.agent_log import AgentLog


def _log_step(db, incident_id, agent_name, action, input_data, output_data, status="success"):
    if db is None:
        return
    try:
        db.add(
            AgentLog(
                incident_id=incident_id,
                agent_name=agent_name,
                action=action,
                input_data=input_data,
                output_data=output_data,
                status=status,
            )
        )
        db.commit()
    except Exception:
        db.rollback()


def _wrap(agent_name: str, action: str, fn):
    def node(state: AgentState) -> AgentState:
        db = state.get("db")
        incident_id = state.get("incident_id")
        try:
            result = fn(state)
            output = {k: v for k, v in result.items() if k != "db"}
            _log_step(db, incident_id, agent_name, action, {"incident_type": state.get("incident_type")}, output)
            return result
        except Exception as exc:
            _log_step(db, incident_id, agent_name, action, {}, {"error": str(exc)}, status="error")
            raise

    return node


def _build_analysis_graph():
    graph = StateGraph(AgentState)
    graph.add_node("commander", _wrap("commander", "Coordinated agent pipeline for incoming incident", commander_agent.run))
    graph.add_node("vision", _wrap("vision", "Analyzed disaster imagery for hazards", vision_agent.run))
    graph.add_node("weather", _wrap("weather", "Assessed weather-driven risk", weather_agent.run))
    graph.add_node("resource", _wrap("resource", "Checked rescue resource availability", resource_agent.run))
    graph.add_node("planning", _wrap("planning", "Generated ranked rescue plan", planning_agent.run))

    graph.set_entry_point("commander")
    graph.add_edge("commander", "vision")
    graph.add_edge("vision", "weather")
    graph.add_edge("weather", "resource")
    graph.add_edge("resource", "planning")
    graph.add_edge("planning", END)

    return graph.compile()


_analysis_pipeline = _build_analysis_graph()
_communication_node = _wrap("communication", "Drafted incident report", communication_agent.run)


def run_analysis_pipeline(state: dict) -> dict:
    """Runs Commander -> Vision -> Weather -> Resource -> Planning. Used by
    /analyze and /generate-plan."""
    return _analysis_pipeline.invoke(state)


def run_communication_agent(state: dict) -> dict:
    """Runs the Communication Agent on top of an already-analyzed state.
    Used by /report, after re-running the analysis pipeline for fresh data."""
    return _communication_node(state)
