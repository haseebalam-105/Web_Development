import { h } from "../../../lib/dom.js";
import { api } from "../../../services/apiClient.js";
import { setToken, isLoggedIn } from "../../../services/auth.js";
import { navigate } from "../../../router.js";

export default function Login() {
  if (isLoggedIn()) {
    setTimeout(() => navigate("/", { replace: true }), 0);
    return h("p", { className: "muted" }, "You are already logged in ...");
  }

  const email = h("input", { type: "email", id: "email", required: true, autocomplete: "email" });
  const password = h("input", { type: "password", id: "password", required: true, autocomplete: "current-password" });
  const message = h("div", { className: "alert error", role: "alert", hidden: true });
  const button = h("button", { type: "submit", className: "btn" }, "Login");

  const form = h(
    "form",
    {
      onsubmit: async (event) => {
        event.preventDefault();
        message.hidden = true;
        button.disabled = true;
        try {
          // /api/auth answers with the token as plain text
          const token = await api.post("/api/auth", { email: email.value, password: password.value }, { auth: false });
          setToken(token);
          navigate("/"); // the products page
        } catch (error) {
          message.textContent = error.message;
          message.hidden = false;
          button.disabled = false;
        }
      },
    },
    h("div", { className: "field" }, h("label", { for: "email" }, "Email"), email),
    h("div", { className: "field" }, h("label", { for: "password" }, "Password"), password),
    message,
    button
  );

  return h("div", {}, h("h2", {}, "Login"), form);
}
