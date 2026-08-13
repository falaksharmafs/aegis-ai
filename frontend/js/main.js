// Cross-cutting behavior shared by every page: auth guard, live clock,
// sidebar toggle/active-link highlighting, topbar user info, and logout.

const SEVERITY_COLORS = { low: "#22c55e", medium: "#f59e0b", high: "#ef4444", critical: "#dc2626" };

function severityColor(severity) {
  return SEVERITY_COLORS[severity] || "#94a3b8";
}

function escapeHtml(value) {
  const div = document.createElement("div");
  div.textContent = value ?? "";
  return div.innerHTML;
}

function guardAuth() {
  const requiresAuth = document.body.dataset.requiresAuth === "true";
  if (requiresAuth && !getToken()) {
    window.location.href = "login.html";
    return false;
  }
  return true;
}

function initLiveClock() {
  const clockEl = document.getElementById("liveClock");
  if (!clockEl) return;
  const tick = () => {
    clockEl.textContent = new Date().toLocaleTimeString([], { hour12: false });
  };
  tick();
  setInterval(tick, 1000);
}

function initSidebarToggle() {
  const sidebar = document.getElementById("sidebar");
  const toggleBtn = document.getElementById("sidebarToggleBtn");
  if (!sidebar || !toggleBtn) return;

  toggleBtn.addEventListener("click", () => {
    sidebar.classList.toggle("sidebar-open");
  });

  document.addEventListener("click", (event) => {
    if (window.innerWidth > 991) return;
    if (sidebar.contains(event.target) || toggleBtn.contains(event.target)) return;
    sidebar.classList.remove("sidebar-open");
  });
}

function highlightActiveNavLink() {
  const currentPage = document.body.dataset.page;
  if (!currentPage) return;
  document.querySelectorAll(".sidebar-nav a[data-page]").forEach((link) => {
    if (link.dataset.page === currentPage) {
      link.classList.add("active-link");
    }
  });
}

async function populateTopbarUser() {
  const nameEl = document.getElementById("topbarUserName");
  if (!nameEl) return;

  let user = getCachedUser();
  if (!user) {
    try {
      user = await API.getMe();
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    } catch (err) {
      return;
    }
  }
  nameEl.textContent = user.full_name;
}

function performLogout() {
  API.logout().catch(() => {});
  clearSession();
  window.location.href = "login.html";
}

function wireLogoutButtons() {
  ["sidebarLogout", "topbarLogout", "settingsLogoutBtn"].forEach((id) => {
    const btn = document.getElementById(id);
    if (btn) {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        performLogout();
      });
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  if (!guardAuth()) return;
  initLiveClock();
  initSidebarToggle();
  highlightActiveNavLink();
  populateTopbarUser();
  wireLogoutButtons();
});
