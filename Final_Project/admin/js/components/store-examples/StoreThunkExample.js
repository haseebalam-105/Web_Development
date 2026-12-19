import { h, mount } from "../../lib/dom.js";
import store from "../../store/index.js";
import { fetchProducts } from "../../store/actions/productActions.js";

// Shows the three states of an API call kept in the store: fetching, success, error.
export default function StoreThunkExample() {
  const holder = h("div");
  const button = h("button", { className: "btn", id: "fetch-products", onclick: () => store.dispatch(fetchProducts()) }, "Fetch Products");

  function draw() {
    const { fetching, fetched, error, products } = store.getState().products;
    button.disabled = fetching;
    mount(
      holder,
      fetching ? h("p", { id: "thunk-status" }, "Loading ... (the server waits 1.5 seconds on purpose)") : null,
      error ? h("p", { className: "error-text", id: "thunk-status" }, "Something went wrong: " + error) : null,
      fetched
        ? h(
            "div",
            {},
            h("p", { id: "thunk-status", className: "muted" }, `${products.length} products fetched`),
            h("ul", { id: "thunk-list" }, products.map((product) => h("li", {}, product.name)))
          )
        : null
    );
  }

  // draw again whenever the store changes; stop listening when this page is gone
  const unsubscribe = store.subscribe(() => {
    if (!document.body.contains(holder)) return unsubscribe();
    draw();
  });
  draw();

  return h("div", {}, h("h2", {}, "Store Thunk Example"), h("p", { className: "muted" }, "Uses the public API  GET /api/public/products  (no login needed)."), button, holder);
}
