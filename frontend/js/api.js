// Central API client: base URL resolution, fetch wrapper, and one function
// per backend endpoint. Every other JS module talks to the backend only
// through the `API` object below.

const API_BASE_URL =
  window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
    ? "http://127.0.0.1:8000"
    : "https://aegis-ai-backend.onrender.com"; // TODO (Phase 9): replace with your deployed Render URL

const TOKEN_KEY = "aegis_token";
const USER_KEY = "aegis_user";

function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

function setSession(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

function getCachedUser() {
  const raw = localStorage.getItem(USER_KEY);
  return raw ? JSON.parse(raw) : null;
}

function buildQueryString(params) {
  if (!params) return "";
  const entries = Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== "");
  if (entries.length === 0) return "";
  return "?" + new URLSearchParams(entries).toString();
}

async function apiRequest(endpoint, { method = "GET", body = null, auth = true } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (auth) {
    const token = getToken();
    if (token) headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (response.status === 401 && auth) {
    clearSession();
    if (!window.location.pathname.endsWith("login.html")) {
      window.location.href = "login.html";
    }
    throw new Error("Session expired. Please log in again.");
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.detail || "Something went wrong. Please try again.");
  }

  return data;
}

const API = {
  register: (payload) => apiRequest("/auth/register", { method: "POST", body: payload, auth: false }),
  login: (payload) => apiRequest("/auth/login", { method: "POST", body: payload, auth: false }),
  logout: () => apiRequest("/auth/logout", { method: "POST" }),
  getMe: () => apiRequest("/auth/me"),
  updateProfile: (fullName) => apiRequest("/auth/me", { method: "PATCH", body: { full_name: fullName } }),

  getAlerts: (params) => apiRequest(`/alerts${buildQueryString(params)}`),
  getWeather: (params) => apiRequest(`/weather${buildQueryString(params)}`),
  getHospitals: () => apiRequest("/hospitals"),
  getResources: (params) => apiRequest(`/resources${buildQueryString(params)}`),
  getIncidents: (params) => apiRequest(`/incidents${buildQueryString(params)}`),
  getMapData: () => apiRequest("/map"),

  getAgents: () => apiRequest("/agents"),
  getAgentLogs: (limit = 50) => apiRequest(`/agents/logs?limit=${limit}`),

  analyze: (payload) => apiRequest("/analyze", { method: "POST", body: payload }),
  generatePlan: (incidentId) => apiRequest("/generate-plan", { method: "POST", body: { incident_id: incidentId } }),
  createReport: (incidentId) => apiRequest("/report", { method: "POST", body: { incident_id: incidentId } }),
  getReports: (incidentId) => apiRequest(`/reports/${incidentId}`),
};
