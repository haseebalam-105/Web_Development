import { h } from "../../../lib/dom.js";
import { api } from "../../../services/apiClient.js";
import { linkTo } from "../../../router.js";

export default function Register() {
  const name = h("input", { type: "text", id: "name", required: true, minlength: 2, autocomplete: "name" });
  const email = h("input", { type: "email", id: "email", required: true, autocomplete: "email" });
  const password = h("input", { type: "password", id: "password", required: true, minlength: 6, autocomplete: "new-password" });
  const message = h("div", { role: "alert", hidden: true });
  const button = h("button", { type: "submit", className: "btn" }, "Register");

  const form = h(
    "form",
    {
      onsubmit: async (event) => {
        event.preventDefault();
        message.hidden = true;
        button.disabled = true;
        try {
          await api.post("/api/auth/register", { name: name.value, email: email.value, password: password.value }, { auth: false });
          form.reset();
          message.className = "alert success";
          message.replaceChildren(
            "Account created. ",
            h("a", { href: linkTo("/login"), "data-link": true }, "Login here"),
            ". New accounts are customers; an admin must give you the admin role to use this panel."
          );
        } catch (error) {
          message.className = "alert error";
          message.textContent = error.message;
        }
        message.hidden = false;
        button.disabled = false;
      },
    },
    h("div", { className: "field" }, h("label", { for: "name" }, "Name"), name),
    h("div", { className: "field" }, h("label", { for: "email" }, "Email"), email),
    h("div", { className: "field" }, h("label", { for: "password" }, "Password (at least 6 characters)"), password),
    message,
    button
  );

  return h("div", {}, h("h2", {}, "Register"), form);
}
