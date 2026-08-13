// Agents Panel: renders the 6 agent status cards and the agent activity log.

const AGENT_ICONS = {
  commander: "fa-user-tie",
  vision: "fa-camera",
  weather: "fa-cloud-bolt",
  planning: "fa-diagram-project",
  resource: "fa-boxes-stacked",
  communication: "fa-tower-broadcast",
};

function formatTimestamp(value) {
  if (!value) return "Never run";
  return new Date(value).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
}

function renderAgentCards(agents) {
  const container = document.getElementById("agentCardsRow");
  container.innerHTML = agents
    .map(
      (a) => `
      <div class="col-md-6 col-lg-4">
        <div class="glass-card agent-card p-3 h-100">
          <div class="d-flex align-items-start gap-3">
            <div class="agent-icon"><i class="fa-solid ${AGENT_ICONS[a.name] || "fa-robot"}"></i></div>
            <div class="flex-grow-1">
              <div class="d-flex justify-content-between align-items-start">
                <h6 class="fw-bold mb-1">${escapeHtml(a.display_name)}</h6>
                <span class="status-badge" style="background:${a.status === "error" ? "#ef444422" : "#22c55e22"};color:${a.status === "error" ? "#ef4444" : "#22c55e"}">${escapeHtml(a.status)}</span>
              </div>
              <p class="text-muted-light small mb-2">${escapeHtml(a.description)}</p>
              <div class="text-faint small">Last run: ${formatTimestamp(a.last_run)}</div>
            </div>
          </div>
        </div>
      </div>`
    )
    .join("");
}

function renderAgentLogs(logs) {
  const tbody = document.getElementById("agentLogsBody");
  if (!logs.length) {
    tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted-light">No agent activity yet. Run a Disaster Analysis to generate logs.</td></tr>';
    return;
  }
  tbody.innerHTML = logs
    .map(
      (l) => `
      <tr>
        <td class="text-nowrap">${formatTimestamp(l.created_at)}</td>
        <td class="text-capitalize">${escapeHtml(l.agent_name)}</td>
        <td>${escapeHtml(l.action)}</td>
        <td>${l.incident_id ?? "--"}</td>
        <td><span class="status-badge" style="background:${l.status === "error" ? "#ef444422" : "#22c55e22"};color:${l.status === "error" ? "#ef4444" : "#22c55e"}">${escapeHtml(l.status)}</span></td>
      </tr>`
    )
    .join("");
}

async function loadAgentsPanel() {
  const [agentsRes, logsRes] = await Promise.allSettled([API.getAgents(), API.getAgentLogs(100)]);
  renderAgentCards(agentsRes.status === "fulfilled" ? agentsRes.value : []);
  renderAgentLogs(logsRes.status === "fulfilled" ? logsRes.value : []);
}

document.addEventListener("DOMContentLoaded", () => {
  if (!getToken()) return;
  loadAgentsPanel();
});
