/* auth-pages.js - the login and register forms (login.html and register.html).
   The checks below are only for quick feedback in the browser; the server checks everything again. */

const authRules = {
  name: { regex: /^(?=.{2,50}$)[A-Za-z]+\.?(?:[ '-][A-Za-z]+\.?)*$/, message: "Enter your name (letters only, 2 to 50 characters)." },
  email: { regex: /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/, message: "Enter a valid email address, for example name@example.com." },
  password: { regex: /^(?=.*[A-Za-z])(?=.*\d).{8,72}$/, message: "Use 8 to 72 characters with at least one letter and one number." },
};

const authForm = document.getElementById("login-form") || document.getElementById("register-form");
const isRegister = authForm.id === "register-form";
const alertBox = document.getElementById("form-alert");
const submitButton = document.getElementById("auth-submit");

// "next" says which page to open after login. Only plain page names like checkout.html are accepted.
const requestedNext = new URLSearchParams(window.location.search).get("next") || "";
const nextPage = /^[a-z-]+\.html$/.test(requestedNext) ? requestedNext : "index.html";
document.getElementById("switch-link").href = `${isRegister ? "login" : "register"}.html?next=${encodeURIComponent(nextPage)}`;

if (Auth.isLoggedIn()) {
  window.location.replace(nextPage);
}

function setError(field, message) {
  const box = document.getElementById(`${field.id}-error`);
  field.classList.toggle("is-invalid", message !== "");
  field.setAttribute("aria-invalid", message !== "" ? "true" : "false");
  box.textContent = message;
}

function check(field) {
  let message = "";
  if (field.id === "confirm") {
    message = field.value === "" ? "Please type the password again." : field.value !== document.getElementById("password").value ? "The passwords do not match." : "";
  } else if (field.id === "password" && !isRegister) {
    message = field.value === "" ? "Enter your password." : "";      // at login we do not judge the password's shape
  } else if (authRules[field.id]) {
    const value = field.id === "password" ? field.value : field.value.trim();
    message = value === "" ? "This field is required." : authRules[field.id].regex.test(value) ? "" : authRules[field.id].message;
  }
  setError(field, message);
  return message === "";
}

const fields = Array.from(authForm.elements).filter((el) => el.tagName === "INPUT");
fields.forEach((field) => {
  field.addEventListener("blur", () => check(field));
  field.addEventListener("input", () => field.classList.contains("is-invalid") && check(field));
});

authForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  alertBox.hidden = true;

  const results = fields.map((field) => ({ field, ok: check(field) }));
  const firstBad = results.find((r) => !r.ok);
  if (firstBad) {
    firstBad.field.focus();
    return;
  }

  const value = (id) => document.getElementById(id).value;
  submitButton.disabled = true;
  const label = submitButton.textContent;
  submitButton.textContent = "Please wait...";

  try {
    if (isRegister) {
      await Auth.register({ name: value("name").trim(), email: value("email").trim(), password: value("password") });
    } else {
      await Auth.login({ email: value("email").trim(), password: value("password") });
    }
    window.location.assign(nextPage);
  } catch (error) {
    // 400: the server rejected a field. 401: wrong login. 409: email already used. 0: server not running.
    if (error.status === 400 && error.details) {
      Object.entries(error.details).forEach(([name, message]) => {
        const field = document.getElementById(name);
        if (field) setError(field, message);
      });
    }
    alertBox.textContent = error.message;
    alertBox.hidden = false;
    submitButton.disabled = false;
    submitButton.textContent = label;
  }
});
