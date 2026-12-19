import { h, mount, imageUrl, formatPrice } from "../lib/dom.js";
import { api } from "../services/apiClient.js";
import { linkTo } from "../router.js";
import AuthCheck from "../components/views/auth/AuthCheck.js";

export default function ProductDetails({ id }) {
  return AuthCheck(() => {
    const root = h("div", {}, h("p", { className: "muted" }, "Loading ..."));

    api
      .get("/api/products/" + encodeURIComponent(id))
      .then((product) => {
        mount(
          root,
          h("a", { href: linkTo("/"), "data-link": true }, "← Back to products"),
          h(
            "div",
            { className: "details", style: { marginTop: "1rem" } },
            product.image ? h("img", { src: imageUrl(product.image), alt: product.name }) : null,
            h(
              "div",
              {},
              h("h2", { id: "detail-name" }, product.name),
              h("p", { style: { fontSize: "1.3rem", fontWeight: 700 } }, formatPrice(product.price)),
              h("p", {}, h("strong", {}, "Category: "), product.department || "-"),
              h("p", {}, h("strong", {}, "Color: "), product.color || "-"),
              h("p", {}, product.description),
              h("a", { className: "btn", href: linkTo("/products/edit/" + product._id), "data-link": true }, "Edit")
            )
          )
        );
      })
      .catch((error) => {
        mount(root, h("div", { className: "alert error" }, error.status === 404 || error.status === 400 ? "Product not found." : error.message));
      });

    return root;
  });
}
