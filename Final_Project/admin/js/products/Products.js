import { h, mount } from "../lib/dom.js";
import { api } from "../services/apiClient.js";
import { linkTo } from "../router.js";
import AuthCheck from "../components/views/auth/AuthCheck.js";
import SingleProduct from "./SingleProduct.js";

const PAGE_SIZE = 8;

// the products page (needs an admin login): list, pagination, delete
export default function Products() {
  return AuthCheck(() => {
    const root = h("div");
    let products = null;
    let error = "";
    let page = 1;

    async function load() {
      try {
        products = await api.get("/api/products");
      } catch (e) {
        error = e.message;
      }
      draw();
    }

    async function remove(product) {
      if (!window.confirm(`Delete "${product.name}"?`)) return;
      try {
        await api.delete("/api/products/" + product._id);
        products = products.filter((p) => p._id !== product._id);
        page = Math.min(page, Math.max(1, Math.ceil(products.length / PAGE_SIZE)));
      } catch (e) {
        error = e.message;
      }
      draw();
    }

    function pagination(totalPages) {
      if (totalPages <= 1) return null;
      const button = (label, target, disabled, current) =>
        h("button", { className: "btn small outline" + (current ? " current" : ""), disabled, onclick: () => { page = target; draw(); } }, label);
      const numbers = Array.from({ length: totalPages }, (_, i) => button(String(i + 1), i + 1, false, i + 1 === page));
      return h("div", { className: "pagination" }, button("Previous", page - 1, page <= 1), numbers, button("Next", page + 1, page >= totalPages));
    }

    function draw() {
      const header = h(
        "div",
        { className: "toolbar" },
        h("h2", { style: { margin: 0 } }, "Products"),
        h("a", { className: "btn", href: linkTo("/products/create"), "data-link": true }, "Add New Product")
      );
      if (error) return mount(root, header, h("div", { className: "alert error" }, "Something went wrong: " + error));
      if (products === null) return mount(root, header, h("p", { className: "muted" }, "Loading ..."));
      if (products.length === 0) return mount(root, header, h("p", {}, "There are no products yet."));

      const totalPages = Math.ceil(products.length / PAGE_SIZE);
      const shown = products.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
      mount(
        root,
        header,
        h("p", { className: "muted" }, `${products.length} products, page ${page} of ${totalPages}`),
        shown.map((product) => SingleProduct({ product, onDelete: remove })),
        pagination(totalPages)
      );
    }

    draw();
    load();
    return root;
  });
}
