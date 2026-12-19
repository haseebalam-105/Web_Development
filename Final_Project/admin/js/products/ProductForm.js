import { h, mount, imageUrl } from "../lib/dom.js";
import { api } from "../services/apiClient.js";
import { navigate, linkTo } from "../router.js";
import AuthCheck from "../components/views/auth/AuthCheck.js";

// The create form (no id) and the edit form (with id) are the same component.
export default function ProductForm({ id } = {}) {
  return AuthCheck(() => {
    const editing = Boolean(id);
    const root = h("div", {}, h("p", { className: "muted" }, "Loading ..."));

    Promise.all([api.get("/api/categories"), editing ? api.get("/api/products/" + encodeURIComponent(id)) : Promise.resolve({})])
      .then(([categories, product]) => draw(categories, product))
      .catch((error) => mount(root, h("div", { className: "alert error" }, error.status === 404 || error.status === 400 ? "Product not found." : error.message)));

    function draw(categories, product) {
      const field = (labelText, input, errorBox) => h("div", { className: "field" }, h("label", { for: input.id }, labelText), input, errorBox);
      const errorBox = () => h("div", { className: "error-text" });

      const name = h("input", { type: "text", id: "name", value: product.name || "" });
      const price = h("input", { type: "number", id: "price", min: 0, step: 1, value: product.price !== undefined ? product.price : "" });
      const color = h("input", { type: "text", id: "color", value: product.color || "" });
      const department = h(
        "select",
        { id: "department" },
        h("option", { value: "" }, "- none -"),
        categories.map((c) => h("option", { value: c.name, selected: product.department === c.name }, c.name))
      );
      const description = h("textarea", { id: "description", rows: 4 }, product.description || "");
      const image = h("input", { type: "file", id: "image", accept: "image/*" });
      const preview = h("img", { className: "preview", alt: "", hidden: !product.image, src: product.image ? imageUrl(product.image) : "" });
      const nameError = errorBox();
      const priceError = errorBox();
      const progressBar = h("div", { className: "progress-bar" }, "0%");
      const progress = h("div", { className: "progress", hidden: true }, progressBar);
      const message = h("div", { className: "alert error", role: "alert", hidden: true });
      const submit = h("button", { type: "submit", className: "btn", id: "save-product" }, editing ? "Update Product" : "Create Product");

      image.addEventListener("change", () => {
        const file = image.files[0];
        if (file) {
          preview.src = URL.createObjectURL(file);
          preview.hidden = false;
        }
      });

      const form = h(
        "form",
        {
          onsubmit: async (event) => {
            event.preventDefault();
            message.hidden = true;

            // quick checks in the browser; the server checks again
            nameError.textContent = name.value.trim() ? "" : "Name is required";
            priceError.textContent = price.value !== "" && Number(price.value) >= 0 ? "" : "Enter a price of 0 or more";
            if (nameError.textContent || priceError.textContent) return;

            const data = new FormData(); // FormData is needed to send a file
            data.append("name", name.value.trim());
            data.append("price", price.value);
            data.append("color", color.value.trim());
            data.append("department", department.value);
            data.append("description", description.value.trim());
            if (image.files[0]) data.append("image", image.files[0]);

            submit.disabled = true;
            progress.hidden = false;
            try {
              const onUploadProgress = (percent) => {
                progressBar.style.width = percent + "%";
                progressBar.textContent = percent + "%";
              };
              if (editing) await api.put("/api/products/" + product._id, data, { onUploadProgress });
              else await api.post("/api/products", data, { onUploadProgress });
              navigate("/");
            } catch (error) {
              message.textContent = error.message;
              message.hidden = false;
              submit.disabled = false;
              progress.hidden = true;
            }
          },
        },
        field("Product Name", name, nameError),
        field("Price (Rs.)", price, priceError),
        field("Color", color),
        field("Category", department),
        field("Description", description),
        h("div", { className: "field" }, h("label", { for: "image" }, editing ? "Change Image" : "Product Image"), image, preview),
        progress,
        message,
        submit,
        " ",
        h("a", { className: "btn outline", href: linkTo("/"), "data-link": true }, "Cancel")
      );

      mount(root, h("h2", {}, editing ? "Edit Product" : "Create New Product"), form);
    }

    return root;
  });
}
