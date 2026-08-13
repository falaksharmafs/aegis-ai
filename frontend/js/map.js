// Full-page Live Map: renders hospitals, incidents (as hazard zones), rescue
// resources, and the user's own location as toggleable Leaflet layers.

const INCIDENT_TYPE_COLORS = {
  fire: "#ef4444",
  flood: "#3b82f6",
  collapse: "#f59e0b",
  medical: "#a855f7",
  other: "#64748b",
};

const RESOURCE_TYPE_ICONS = {
  ambulance: "fa-truck-medical",
  fire_truck: "fa-truck-droplet",
  food: "fa-box",
  water: "fa-droplet",
  medical_kit: "fa-briefcase-medical",
};

let map;
const layers = {
  hospitals: L.layerGroup(),
  incidents: L.layerGroup(),
  resources: L.layerGroup(),
  userLocation: L.layerGroup(),
};

function initMap() {
  map = L.map("fullMap", { zoomControl: true }).setView([12.9716, 77.5946], 12);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap contributors",
    maxZoom: 19,
  }).addTo(map);

  Object.values(layers).forEach((layer) => layer.addTo(map));
}

function populateHospitals(hospitals) {
  hospitals.forEach((h) => {
    L.circleMarker([h.latitude, h.longitude], {
      radius: 8,
      color: "#22c55e",
      fillColor: "#22c55e",
      fillOpacity: 0.85,
      weight: 2,
    })
      .bindPopup(
        `<b>${escapeHtml(h.name)}</b><br>${h.available_beds}/${h.total_beds} beds available<br>${escapeHtml(h.contact_number || "")}`
      )
      .addTo(layers.hospitals);
  });
}

function populateIncidents(incidents) {
  incidents.forEach((i) => {
    const color = INCIDENT_TYPE_COLORS[i.incident_type] || INCIDENT_TYPE_COLORS.other;
    L.circle([i.latitude, i.longitude], {
      radius: 400,
      color,
      fillColor: color,
      fillOpacity: 0.25,
      weight: 2,
    })
      .bindPopup(`<b>${escapeHtml(i.title)}</b><br class="text-capitalize">${escapeHtml(i.incident_type)} · ${escapeHtml(i.severity)} severity`)
      .addTo(layers.incidents);
  });
}

function populateResources(resources) {
  resources
    .filter((r) => r.latitude && r.longitude)
    .forEach((r) => {
      const icon = L.divIcon({
        html: `<i class="fa-solid ${RESOURCE_TYPE_ICONS[r.resource_type] || "fa-truck"}" style="color:#a855f7"></i>`,
        className: "map-resource-icon",
        iconSize: [22, 22],
      });
      L.marker([r.latitude, r.longitude], { icon })
        .bindPopup(`<b>${escapeHtml(r.name)}</b><br class="text-capitalize">${escapeHtml(r.status)}`)
        .addTo(layers.resources);
    });
}

function showUserLocation() {
  if (!navigator.geolocation) return;
  navigator.geolocation.getCurrentPosition(
    (position) => {
      const { latitude, longitude } = position.coords;
      L.circleMarker([latitude, longitude], {
        radius: 9,
        color: "#e2e8f0",
        fillColor: "#e2e8f0",
        fillOpacity: 0.9,
        weight: 2,
      })
        .bindPopup("Your Location")
        .addTo(layers.userLocation);
    },
    () => {
      // User denied location access — the toggle simply stays empty.
    }
  );
}

function wireLayerToggles() {
  const toggles = {
    layerHospitals: layers.hospitals,
    layerIncidents: layers.incidents,
    layerResources: layers.resources,
    layerUserLocation: layers.userLocation,
  };
  Object.entries(toggles).forEach(([checkboxId, layer]) => {
    const checkbox = document.getElementById(checkboxId);
    if (!checkbox) return;
    checkbox.addEventListener("change", () => {
      if (checkbox.checked) {
        map.addLayer(layer);
      } else {
        map.removeLayer(layer);
      }
    });
  });
}

async function loadMapData() {
  try {
    const data = await API.getMapData();
    populateHospitals(data.hospitals);
    populateIncidents(data.incidents);
    populateResources(data.resources);
  } catch (err) {
    console.error("Failed to load map data:", err.message);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  if (!getToken()) return;
  initMap();
  wireLayerToggles();
  showUserLocation();
  loadMapData();
});
