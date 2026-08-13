// Hospital Panel: cards with bed capacity, contact info, and a client-side
// search filter (dataset is small enough that no server-side search is needed).

let allHospitals = [];

function renderHospitals(hospitals) {
  const container = document.getElementById("hospitalsRow");
  if (!hospitals.length) {
    container.innerHTML = '<div class="col-12 text-center text-muted-light py-5">No hospitals match your search.</div>';
    return;
  }
  container.innerHTML = hospitals
    .map((h) => {
      const pct = h.total_beds > 0 ? Math.round((h.available_beds / h.total_beds) * 100) : 0;
      const specialties = (h.specialties || "")
        .split(",")
        .filter(Boolean)
        .map((s) => `<span class="specialty-badge text-capitalize">${escapeHtml(s.trim())}</span>`)
        .join("");
      return `
      <div class="col-md-6 col-lg-4">
        <div class="glass-card hospital-card p-3 h-100">
          <div class="d-flex justify-content-between align-items-start mb-2">
            <h6 class="fw-bold mb-0">${escapeHtml(h.name)}</h6>
            <i class="fa-solid fa-hospital text-accent"></i>
          </div>
          <p class="text-muted-light small mb-3">${escapeHtml(h.address || "Address not available")}</p>

          <div class="d-flex justify-content-between small mb-1">
            <span>Bed Availability</span>
            <span class="text-muted-light">${h.available_beds}/${h.total_beds}</span>
          </div>
          <div class="capacity-bar mb-3"><div class="capacity-bar-fill" style="width:${pct}%"></div></div>

          <div class="mb-3">${specialties || '<span class="text-muted-light small">No listed specialties</span>'}</div>

          <div class="text-muted-light small"><i class="fa-solid fa-phone me-1"></i>${escapeHtml(h.contact_number || "N/A")}</div>
        </div>
      </div>`;
    })
    .join("");
}

function filterHospitals(query) {
  const q = query.trim().toLowerCase();
  if (!q) return allHospitals;
  return allHospitals.filter(
    (h) => h.name.toLowerCase().includes(q) || (h.specialties || "").toLowerCase().includes(q)
  );
}

async function loadHospitals() {
  try {
    allHospitals = await API.getHospitals();
    renderHospitals(allHospitals);
  } catch (err) {
    document.getElementById("hospitalsRow").innerHTML =
      `<div class="col-12 text-center text-danger py-5">${escapeHtml(err.message)}</div>`;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  if (!getToken()) return;
  loadHospitals();
  document.getElementById("hospitalSearch").addEventListener("input", (e) => {
    renderHospitals(filterHospitals(e.target.value));
  });
});
