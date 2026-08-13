// Login page logic. Also supports inline registration via the same form,
// toggled by the "Register" link, so a fresh user can create an account
// without a separate page.

let isRegisterMode = false;

function setSubmitLoading(isLoading) {
  const btn = document.getElementById("loginSubmitBtn");
  const btnText = btn.querySelector(".btn-text");
  const spinner = btn.querySelector(".spinner-border");
  btn.disabled = isLoading;
  spinner.classList.toggle("d-none", !isLoading);
  btnText.classList.toggle("d-none", isLoading);
}

function showLoginError(message) {
  const errorEl = document.getElementById("loginError");
  errorEl.textContent = message;
  errorEl.classList.remove("d-none");
}

function hideLoginError() {
  document.getElementById("loginError").classList.add("d-none");
}

function toggleRegisterMode(event) {
  event.preventDefault();
  isRegisterMode = !isRegisterMode;

  const form = document.getElementById("loginForm");
  const link = document.getElementById("showRegisterLink");
  const submitBtnText = document.querySelector("#loginSubmitBtn .btn-text");

  let nameField = document.getElementById("fullNameField");
  if (isRegisterMode && !nameField) {
    nameField = document.createElement("div");
    nameField.className = "mb-3";
    nameField.id = "fullNameField";
    nameField.innerHTML = `
      <label for="fullName" class="form-label">Full Name</label>
      <div class="input-group input-group-glass">
        <span class="input-group-text"><i class="fa-solid fa-user"></i></span>
        <input type="text" class="form-control" id="fullName" placeholder="Jane Doe" required>
      </div>`;
    form.insertBefore(nameField, form.firstChild);
  } else if (nameField) {
    nameField.remove();
  }

  submitBtnText.textContent = isRegisterMode ? "Create Account" : "Log In";
  link.textContent = isRegisterMode ? "Back to login" : "Register";
  hideLoginError();
}

async function handleLoginSubmit(event) {
  event.preventDefault();
  hideLoginError();

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  setSubmitLoading(true);
  try {
    if (isRegisterMode) {
      const fullName = document.getElementById("fullName").value.trim();
      await API.register({ full_name: fullName, email, password });
    }
    const result = await API.login({ email, password });
    setSession(result.access_token, result.user);
    window.location.href = "dashboard.html";
  } catch (err) {
    showLoginError(err.message);
  } finally {
    setSubmitLoading(false);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  if (getToken()) {
    window.location.href = "dashboard.html";
    return;
  }
  document.getElementById("loginForm").addEventListener("submit", handleLoginSubmit);
  document.getElementById("showRegisterLink").addEventListener("click", toggleRegisterMode);
});
