import { h } from "../../../lib/dom.js";
import { isLoggedIn, isAdmin } from "../../../services/auth.js";
import { navigate } from "../../../router.js";

// Wraps a page that needs a login: AuthCheck(() => pageElement)
// - not logged in -> goes to /login
// - logged in but not an admin -> a message (the API would answer 403 anyway)
export default function AuthCheck(renderPage) {
  if (!isLoggedIn()) {
    setTimeout(() => navigate("/login", { replace: true }), 0);
    return h("p", { className: "muted" }, "Redirecting to login ...");
  }
  if (!isAdmin()) {
    return h(
      "div",
      { className: "alert error" },
      "Admin access required. Your account is a customer account. Ask an admin to give you the admin role."
    );
  }
  return renderPage();
}
