// Disaster Analysis page: submits an incident, renders the agent pipeline's
// hazards/weather/resources/plan output, and can generate a full report.
//
// Note: the image upload field is UI-only for now — there's no image upload
// endpoint yet. Phase 8 (Vision Agent) is expected to add one; until then the
// file input is inert and not sent with the analyze request.

let currentIncidentId = null;

function setAnalyzeLoading(isLoading) {
  const btn = document.getElementById("analyzeSubmitBtn");
  btn.disabled = isLoading;
  btn.querySelector(".btn-text").classList.toggle("d-none", isLoading);
  btn.querySelector(".spinner-border").classList.toggle("d-none", !isLoading);
}

function showAnalysisError(message) {
  const el = document.getElementById("analysisError");
  el.textContent = message;
  el.classList.remove("d-none");
}

function hideAnalysisError() {
  document.getElementById("analysisError").classList.add("d-none");
}

function renderAnalysisResult(result) {
  document.getElementById("analysisResultsEmpty").classList.add("d-none");
  document.getElementById("analysisResults").classList.remove("d-none");

  document.getElementById("resultSeverity").textContent = result.incident.severity;
  document.getElementById("resultWeatherRisk").textContent = result.weather_risk;
  document.getElementById("resultResourceAvail").textContent = result.resource_availability;

  document.getElementById("resultHazards").innerHTML = result.hazards_detected
    .map((h) => `<span class="hazard-badge">${escapeHtml(h)}</span>`)
    .join("");

  document.getElementById("resultPlan").innerHTML = result.plan
    .map((step) => `<li>${escapeHtml(step.action)}</li>`)
    .join("");

  document.getElementById("reportOutput").classList.add("d-none");
  currentIncidentId = result.incident.id;
}

async function handleAnalysisSubmit(event) {
  event.preventDefault();
  hideAnalysisError();

  const payload = {
    title: document.getElementById("incidentTitle").value.trim(),
    incident_type: document.getElementById("incidentType").value,
    latitude: parseFloat(document.getElementById("incidentLat").value),
    longitude: parseFloat(document.getElementById("incidentLng").value),
    description: document.getElementById("incidentDescription").value.trim() || null,
  };

  setAnalyzeLoading(true);
  try {
    const result = await API.analyze(payload);
    renderAnalysisResult(result);
  } catch (err) {
    showAnalysisError(err.message);
  } finally {
    setAnalyzeLoading(false);
  }
}

function useMyLocation() {
  if (!navigator.geolocation) return;
  navigator.geolocation.getCurrentPosition((position) => {
    document.getElementById("incidentLat").value = position.coords.latitude.toFixed(6);
    document.getElementById("incidentLng").value = position.coords.longitude.toFixed(6);
  });
}

async function handleGenerateReport() {
  if (!currentIncidentId) return;
  const btn = document.getElementById("generateReportBtn");
  btn.disabled = true;
  try {
    const report = await API.createReport(currentIncidentId);
    document.getElementById("reportText").textContent = report.full_report;
    document.getElementById("reportOutput").classList.remove("d-none");
  } catch (err) {
    showAnalysisError(err.message);
  } finally {
    btn.disabled = false;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  if (!getToken()) return;
  document.getElementById("analysisForm").addEventListener("submit", handleAnalysisSubmit);
  document.getElementById("useMyLocationBtn").addEventListener("click", useMyLocation);
  document.getElementById("generateReportBtn").addEventListener("click", handleGenerateReport);
});
