// Dashboard page: fetches every widget's data in parallel and renders it.
// Each render function fails independently so one bad endpoint doesn't blank
// out the whole dashboard.

const AGENT_ICONS = {
  commander: "fa-user-tie",
  vision: "fa-camera",
  weather: "fa-cloud-bolt",
  planning: "fa-diagram-project",
  resource: "fa-boxes-stacked",
  communication: "fa-tower-broadcast",
};

function renderStats({ alerts, incidents, resources, hospitals }) {
  document.getElementById("statActiveAlerts").textContent = alerts.filter((a) => a.status === "active").length;
  document.getElementById("statIncidents").textContent = incidents.filter((i) => i.status === "active").length;
  document.getElementById("statResources").textContent = resources.filter((r) => r.status === "deployed").length;
  document.getElementById("statHospitals").textContent = hospitals.length;
}

function renderAlertsList(alerts) {
  const container = document.getElementById("alertsList");
  if (!alerts.length) {
    container.innerHTML = '<div class="text-center text-muted-light py-4">No active alerts.</div>';
    return;
  }
  container.innerHTML = alerts
    .slice(0, 6)
    .map(
      (a) => `
      <div class="alert-item">
        <span class="alert-severity-dot" style="background:${severityColor(a.severity)}"></span>
        <div>
          <div class="fw-semibold">${escapeHtml(a.title)}</div>
          <div class="text-muted-light small text-capitalize">${escapeHtml(a.alert_type)} · ${escapeHtml(a.severity)} severity</div>
        </div>
      </div>`
    )
    .join("");
}

function renderWeatherWidget(weatherList) {
  const container = document.getElementById("weatherWidget");
  const latest = weatherList[0];
  if (!latest) {
    container.innerHTML = '<div class="text-center text-muted-light py-4">No weather data available.</div>';
    return;
  }
  container.innerHTML = `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <div>
        <div class="fw-bold fs-4">${latest.temperature ?? "--"}°C</div>
        <div class="text-muted-light small">${escapeHtml(latest.location)}</div>
      </div>
      <i class="fa-solid fa-cloud-showers-heavy fs-1 text-accent"></i>
    </div>
    <div class="row g-2 text-center">
      <div class="col-4">
        <div class="small text-muted-light">Humidity</div>
        <div class="fw-semibold">${latest.humidity ?? "--"}%</div>
      </div>
      <div class="col-4">
        <div class="small text-muted-light">Rainfall</div>
        <div class="fw-semibold">${latest.rainfall_mm ?? "--"}mm</div>
      </div>
      <div class="col-4">
        <div class="small text-muted-light">Wind</div>
        <div class="fw-semibold">${latest.wind_speed_kmh ?? "--"}km/h</div>
      </div>
    </div>
    <div class="mt-3 text-center">
      <span class="status-badge" style="background:${severityColor(latest.flood_risk)}22;color:${severityColor(latest.flood_risk)}">
        Flood Risk: ${escapeHtml(latest.flood_risk)}
      </span>
    </div>`;
}

function renderAgentStatus(agents) {
  const container = document.getElementById("agentStatusList");
  container.innerHTML = agents
    .map(
      (a) => `
      <div class="col-md-6">
        <div class="agent-status-mini">
          <i class="fa-solid ${AGENT_ICONS[a.name] || "fa-robot"}"></i>
          <span>${escapeHtml(a.display_name)}</span>
          <span class="status-dot" style="background:${a.status === "error" ? "#ef4444" : "#22c55e"}"></span>
        </div>
      </div>`
    )
    .join("");
}

function renderHospitalCapacity(hospitals) {
  const container = document.getElementById("hospitalCapacityList");
  if (!hospitals.length) {
    container.innerHTML = '<div class="text-center text-muted-light py-3">No hospital data.</div>';
    return;
  }
  container.innerHTML = hospitals
    .slice(0, 5)
    .map((h) => {
      const pct = h.total_beds > 0 ? Math.round((h.available_beds / h.total_beds) * 100) : 0;
      return `
      <div class="hospital-capacity-item">
        <div class="d-flex justify-content-between small mb-1">
          <span class="fw-semibold">${escapeHtml(h.name)}</span>
          <span class="text-muted-light">${h.available_beds}/${h.total_beds} beds</span>
        </div>
        <div class="capacity-bar"><div class="capacity-bar-fill" style="width:${pct}%"></div></div>
      </div>`;
    })
    .join("");
}

function renderResourcesTable(resources) {
  const tbody = document.getElementById("resourcesTableBody");
  if (!resources.length) {
    tbody.innerHTML = '<tr><td colspan="4" class="text-center text-muted-light">No resources tracked.</td></tr>';
    return;
  }
  tbody.innerHTML = resources
    .map(
      (r) => `
      <tr>
        <td class="text-capitalize">${escapeHtml(r.resource_type.replace("_", " "))}</td>
        <td>${escapeHtml(r.name)}</td>
        <td>${r.quantity}</td>
        <td><span class="status-badge" style="background:${r.status === "available" ? "#22c55e22" : "#f59e0b22"};color:${r.status === "available" ? "#22c55e" : "#f59e0b"}">${escapeHtml(r.status)}</span></td>
      </tr>`
    )
    .join("");
}

function renderRecentIncidents(incidents) {
  const tbody = document.getElementById("recentIncidentsBody");
  if (!incidents.length) {
    tbody.innerHTML = '<tr><td colspan="4" class="text-center text-muted-light">No incidents reported yet.</td></tr>';
    return;
  }
  tbody.innerHTML = incidents
    .slice(0, 6)
    .map(
      (i) => `
      <tr>
        <td>${escapeHtml(i.title)}</td>
        <td class="text-capitalize">${escapeHtml(i.incident_type)}</td>
        <td><span class="status-badge" style="background:${severityColor(i.severity)}22;color:${severityColor(i.severity)}">${escapeHtml(i.severity)}</span></td>
        <td class="text-capitalize">${escapeHtml(i.status)}</td>
      </tr>`
    )
    .join("");
}

function renderLatestDecisions(logs) {
  const container = document.getElementById("latestDecisionsList");
  const decisionLogs = logs.filter((l) => l.agent_name === "planning" || l.agent_name === "commander");
  if (!decisionLogs.length) {
    container.innerHTML = '<div class="text-center text-muted-light py-4">No agent decisions logged yet.</div>';
    return;
  }
  container.innerHTML = decisionLogs
    .slice(0, 6)
    .map(
      (l) => `
      <div class="decision-item">
        <strong class="text-capitalize">${escapeHtml(l.agent_name)}</strong> — ${escapeHtml(l.action)}
      </div>`
    )
    .join("");
}

let dashboardMapInstance = null;

function renderDashboardMap(mapData) {
  const container = document.getElementById("dashboardMap");
  if (!container || dashboardMapInstance) return;

  dashboardMapInstance = L.map("dashboardMap", { zoomControl: false }).setView([12.9716, 77.5946], 12);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap contributors",
  }).addTo(dashboardMapInstance);

  mapData.hospitals.forEach((h) => {
    L.circleMarker([h.latitude, h.longitude], { radius: 7, color: "#22c55e", fillOpacity: 0.8 })
      .addTo(dashboardMapInstance)
      .bindPopup(`<b>${escapeHtml(h.name)}</b><br>${h.available_beds}/${h.total_beds} beds available`);
  });

  mapData.incidents.forEach((i) => {
    L.circleMarker([i.latitude, i.longitude], { radius: 8, color: "#ef4444", fillOpacity: 0.8 })
      .addTo(dashboardMapInstance)
      .bindPopup(`<b>${escapeHtml(i.title)}</b><br class="text-capitalize">${escapeHtml(i.incident_type)} · ${escapeHtml(i.severity)}`);
  });
}

function renderCharts(incidents, resources) {
  const typeCounts = incidents.reduce((acc, i) => {
    acc[i.incident_type] = (acc[i.incident_type] || 0) + 1;
    return acc;
  }, {});
  renderDisasterTypesChart("chartDisasterTypes", Object.keys(typeCounts).length ? typeCounts : { "No data": 1 });

  const resourceCounts = resources.reduce((acc, r) => {
    acc[r.resource_type] = (acc[r.resource_type] || 0) + r.quantity;
    return acc;
  }, {});
  renderResourcesUsedChart("chartResourcesUsed", resourceCounts);

  // Response time isn't tracked yet (no timestamps for dispatch->arrival), so
  // this chart uses placeholder demo values until that data model exists.
  renderResponseTimeChart("chartResponseTime", ["Mon", "Tue", "Wed", "Thu", "Fri"], [14, 11, 9, 12, 8]);
}

async function loadDashboard() {
  const [alertsRes, weatherRes, resourcesRes, hospitalsRes, agentsRes, incidentsRes, mapRes, logsRes] = await Promise.allSettled([
    API.getAlerts(),
    API.getWeather(),
    API.getResources(),
    API.getHospitals(),
    API.getAgents(),
    API.getIncidents(),
    API.getMapData(),
    API.getAgentLogs(20),
  ]);

  const alerts = alertsRes.status === "fulfilled" ? alertsRes.value : [];
  const weather = weatherRes.status === "fulfilled" ? weatherRes.value : [];
  const resources = resourcesRes.status === "fulfilled" ? resourcesRes.value : [];
  const hospitals = hospitalsRes.status === "fulfilled" ? hospitalsRes.value : [];
  const agents = agentsRes.status === "fulfilled" ? agentsRes.value : [];
  const incidents = incidentsRes.status === "fulfilled" ? incidentsRes.value : [];
  const mapData = mapRes.status === "fulfilled" ? mapRes.value : { hospitals: [], incidents: [], resources: [] };
  const logs = logsRes.status === "fulfilled" ? logsRes.value : [];

  renderStats({ alerts, incidents, resources, hospitals });
  renderAlertsList(alerts);
  renderWeatherWidget(weather);
  renderAgentStatus(agents);
  renderHospitalCapacity(hospitals);
  renderResourcesTable(resources);
  renderRecentIncidents(incidents);
  renderLatestDecisions(logs);
  renderDashboardMap(mapData);
  renderCharts(incidents, resources);
}

document.addEventListener("DOMContentLoaded", () => {
  if (!getToken()) return;
  loadDashboard();
});
