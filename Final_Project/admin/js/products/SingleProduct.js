import { h } from "../lib/dom.js";
import { linkTo } from "../router.js";
import { imageUrl, formatPrice } from "../lib/dom.js";

// one row of the products list
export default function SingleProduct({ product, onDelete }) {
  return h(
    "div",
    { className: "product-row", "data-testid": "product-row" },
    product.image ? h("img", { src: imageUrl(product.image), alt: product.name }) : h("div", { className: "thumb-placeholder" }),
    h(
      "div",
      {},
      h("h4", {}, h("a", { href: linkTo("/products/details/" + product._id), "data-link": true }, product.name)),
      h("p", {}, formatPrice(product.price)),
      h("p", { className: "muted" }, [product.department, product.color].filter(Boolean).join(" · ")),
      h(
        "div",
        { className: "actions" },
        h("a", { className: "btn small outline", href: linkTo("/products/edit/" + product._id), "data-link": true }, "Edit"),
        h("button", { className: "btn small danger", onclick: () => onDelete(product) }, "Delete")
      )
    )
  );
}
