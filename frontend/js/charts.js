// Shared Chart.js theming + reusable chart builders used by dashboard.js.

const CHART_PALETTE = ["#3b82f6", "#22d3ee", "#f59e0b", "#ef4444", "#22c55e", "#a855f7"];

if (window.Chart) {
  Chart.defaults.color = "#94a3b8";
  Chart.defaults.borderColor = "rgba(255, 255, 255, 0.08)";
  Chart.defaults.font.family = "-apple-system, Segoe UI, Roboto, sans-serif";
}

function renderDisasterTypesChart(canvasId, countsByType) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  new Chart(canvas, {
    type: "doughnut",
    data: {
      labels: Object.keys(countsByType),
      datasets: [{ data: Object.values(countsByType), backgroundColor: CHART_PALETTE, borderWidth: 0 }],
    },
    options: {
      plugins: { legend: { position: "bottom", labels: { boxWidth: 10 } } },
    },
  });
}

function renderResourcesUsedChart(canvasId, countsByType) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  new Chart(canvas, {
    type: "bar",
    data: {
      labels: Object.keys(countsByType),
      datasets: [{ label: "Units", data: Object.values(countsByType), backgroundColor: "#3b82f6", borderRadius: 6 }],
    },
    options: {
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { display: false } },
        y: { beginAtZero: true, grid: { color: "rgba(255,255,255,0.06)" } },
      },
    },
  });
}

function renderResponseTimeChart(canvasId, labels, values) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  new Chart(canvas, {
    type: "line",
    data: {
      labels,
      datasets: [
        {
          label: "Response Time (min)",
          data: values,
          borderColor: "#22d3ee",
          backgroundColor: "rgba(34, 211, 238, 0.15)",
          fill: true,
          tension: 0.35,
          pointRadius: 3,
        },
      ],
    },
    options: {
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { display: false } },
        y: { beginAtZero: true, grid: { color: "rgba(255,255,255,0.06)" } },
      },
    },
  });
}
