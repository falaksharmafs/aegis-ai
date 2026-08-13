// Settings page: profile editing (backed by PATCH /auth/me) and local
// preference toggles (persisted to localStorage — there's no server-side
// preferences model, and these are purely client-side display options).

const PREFS_KEY = "aegis_prefs";

function loadPrefs() {
  const raw = localStorage.getItem(PREFS_KEY);
  return raw ? JSON.parse(raw) : { notifications: true, sound: true, autoRefresh: true };
}

function savePrefs(prefs) {
  localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
}

function populateProfileForm(user) {
  document.getElementById("settingsFullName").value = user.full_name;
  document.getElementById("settingsEmail").value = user.email;
  document.getElementById("settingsRole").value = user.role;
}

function populatePreferences() {
  const prefs = loadPrefs();
  document.getElementById("notifToggle").checked = prefs.notifications;
  document.getElementById("soundToggle").checked = prefs.sound;
  document.getElementById("autoRefreshToggle").checked = prefs.autoRefresh;
}

function wirePreferenceToggles() {
  const notifToggle = document.getElementById("notifToggle");
  const soundToggle = document.getElementById("soundToggle");
  const autoRefreshToggle = document.getElementById("autoRefreshToggle");

  [notifToggle, soundToggle, autoRefreshToggle].forEach((toggle) => {
    toggle.addEventListener("change", () => {
      savePrefs({
        notifications: notifToggle.checked,
        sound: soundToggle.checked,
        autoRefresh: autoRefreshToggle.checked,
      });
    });
  });
}

async function handleProfileSubmit(event) {
  event.preventDefault();
  const fullName = document.getElementById("settingsFullName").value.trim();
  const savedAlert = document.getElementById("settingsSaved");

  try {
    const updatedUser = await API.updateProfile(fullName);
    localStorage.setItem(USER_KEY, JSON.stringify(updatedUser));
    document.getElementById("topbarUserName").textContent = updatedUser.full_name;
    savedAlert.classList.remove("d-none");
    setTimeout(() => savedAlert.classList.add("d-none"), 3000);
  } catch (err) {
    alert(err.message);
  }
}

async function loadSettings() {
  let user = getCachedUser();
  if (!user) {
    user = await API.getMe();
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }
  populateProfileForm(user);
  populatePreferences();
}

document.addEventListener("DOMContentLoaded", () => {
  if (!getToken()) return;
  loadSettings();
  wirePreferenceToggles();
  document.getElementById("profileForm").addEventListener("submit", handleProfileSubmit);
});
