// Entry point of the admin app (like index.js + App.js in a React app).
import { route, setNotFound, afterNavigate, start, navigate, currentPath } from "./router.js";
import { h, mount } from "./lib/dom.js";
import store from "./store/index.js";
import NavBar from "./components/layout/NavBar.js";
import Login from "./components/views/auth/Login.js";
import Register from "./components/views/auth/Register.js";
import Products from "./products/Products.js";
import ProductDetails from "./products/ProductDetails.js";
import ProductForm from "./products/ProductForm.js";
import MenuColorChanger from "./components/store-examples/MenuColorChanger.js";
import StoreThunkExample from "./components/store-examples/StoreThunkExample.js";
import CounterExample from "./components/examples/CounterExample.js";

// ----- the pages -----
route("/", () => Products());
route("/login", () => Login());
route("/register", () => Register());
route("/products/create", () => ProductForm());
route("/products/edit/:id", (params) => ProductForm(params));
route("/products/details/:id", (params) => ProductDetails(params));
route("/store-example", () => MenuColorChanger());
route("/store-thunk-example", () => StoreThunkExample());
route("/counter-example", () => CounterExample());
setNotFound(() => h("div", {}, h("h2", {}, "Page not found"), h("p", {}, "This page does not exist in the admin app.")));

// ----- the menu is drawn again after a page change, a store change, a login or a logout -----
const menuRoot = document.getElementById("menu-root");
const drawMenu = () => mount(menuRoot, NavBar());
afterNavigate(drawMenu);
store.subscribe(drawMenu);

// the server said "401" (token wrong or expired) or the user logged out
window.addEventListener("auth-expired", () => {
  drawMenu();
  const open = ["/login", "/register", "/store-example", "/store-thunk-example", "/counter-example"];
  if (!open.includes(currentPath())) navigate("/login", { replace: true });
});

start(document.getElementById("page-root"));
