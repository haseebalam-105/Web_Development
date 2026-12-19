import { h } from "../../lib/dom.js";
import { linkTo } from "../../router.js";
import store from "../../store/index.js";
import { getUser, isLoggedIn, isAdmin, logout } from "../../services/auth.js";
import { navigate } from "../../router.js";

// the top menu. main.js draws it again after every page change, login, logout and store change.
export default function NavBar() {
  const { theme, products } = store.getState();
  const user = getUser();

  const item = (text, path) => h("li", {}, h("a", { href: linkTo(path), "data-link": true }, text));

  const menu = h(
    "ul",
    { id: "menu", style: { backgroundColor: theme.menuColor } },
    h("li", { className: "brand" }, h("a", { href: linkTo("/"), "data-link": true }, "SAPPHIRE ADMIN")),
    isLoggedIn() ? item("Products", "/") : null,
    h("li", {}, h("a", { href: "/" }, "Visit Website")),
    isAdmin() ? h("li", {}, h("a", { href: "/super-admin" }, "Super Admin (EJS)")) : null,
    item("Store Example", "/store-example"),
    item(products.fetched ? `Store Thunk Example (${products.products.length})` : "Store Thunk Example", "/store-thunk-example"),
    item("Counter Example", "/counter-example"),
    isLoggedIn()
      ? h(
          "li",
          {},
          h(
            "a",
            {
              href: "#",
              onclick: (event) => {
                event.preventDefault();
                logout();
                navigate("/login");
              },
            },
            `Logout (${user.name})`
          )
        )
      : [item("Login", "/login"), item("Register", "/register")]
  );
  return menu;
}
