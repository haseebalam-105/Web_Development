/* products.js - loads products.json with fetch() and builds the pages from it.
   index.html   -> renders the product grid
   product.html -> renders one product (id comes from the address: product.html?id=3) */

const PRODUCTS_URL = "products.json";

// fetch() returns a Promise; async/await lets us read it top to bottom
async function fetchProducts() {
  const response = await fetch(PRODUCTS_URL);
  if (!response.ok) {
    throw new Error(`Could not load ${PRODUCTS_URL} (HTTP ${response.status})`);
  }
  return response.json();
}

// product names go into innerHTML, so special characters are escaped first
const escapeHTML = (text) =>
  String(text).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));

function showError(statusEl, error) {
  console.error(error);
  statusEl.innerHTML = `
    <div class="alert alert-danger d-inline-block text-start" role="alert">
      <strong>Sorry, the products could not be loaded.</strong><br>
      <span class="small">If you opened this file by double-clicking it, start a local server instead (for example VS Code Live Server),
      because browsers block fetch() on file:// addresses.</span>
    </div>`;
  statusEl.removeAttribute("role");
}

// small "Added" feedback on a button
function flashAdded(button) {
  const original = button.dataset.label || button.textContent;
  button.dataset.label = original;
  button.textContent = "Added \u2713";
  button.classList.add("added");
  clearTimeout(button._timer);
  button._timer = setTimeout(() => {
    button.textContent = original;
    button.classList.remove("added");
  }, 1200);

  const badge = document.getElementById("cart-count");
  if (badge) {
    badge.classList.remove("bump");
    void badge.offsetWidth; // restart the CSS animation
    badge.classList.add("bump");
  }
}

// ---------------------------------------------------------------- product grid (index.html)
const cardHTML = ({ id, name, price, image }) => `
      <div class="col">
        <div class="card h-100 border-0 product-card">
          <a href="product.html?id=${id}"><img src="${image}" class="card-img-top" alt="${escapeHTML(name)}"></a>
          <div class="card-body px-0">
            <h2 class="card-title h6"><a href="product.html?id=${id}">${escapeHTML(name)}</a></h2>
            <p class="card-text fw-semibold mb-0">${Cart.formatPrice(price)}</p>
          </div>
          <button type="button" class="btn btn-dark w-100 add-to-cart" data-id="${id}">Add to Cart</button>
        </div>
      </div>`;

async function initGrid(grid) {
  const status = document.getElementById("grid-status");
  try {
    const products = await fetchProducts();
    grid.innerHTML = products.map(cardHTML).join("");
    status.hidden = true;

    // one listener on the grid handles every "Add to Cart" button (event delegation)
    grid.addEventListener("click", (event) => {
      const button = event.target.closest(".add-to-cart");
      if (!button) {
        return;
      }
      const product = products.find((p) => p.id === Number(button.dataset.id));
      if (product) {
        Cart.add(product);
        flashAdded(button);
      }
    });
  } catch (error) {
    showError(status, error);
  }
}

// ---------------------------------------------------------------- product page (product.html)
const detailHTML = ({ id, name, price, image, description }) => `
    <div class="row g-4 g-lg-5">
      <div class="col-12 col-md-6">
        <img src="${image}" class="img-fluid w-100 product-image" alt="${escapeHTML(name)}">
      </div>
      <div class="col-12 col-md-6">
        <h2 class="h3">${escapeHTML(name)}</h2>
        <p class="fs-4 fw-semibold">${Cart.formatPrice(price)}</p>
        <p>${escapeHTML(description)}</p>
        <div class="mb-3 quantity-box">
          <label for="quantity" class="form-label">Quantity</label>
          <input type="number" id="quantity" class="form-control" value="1" min="1" max="${Cart.MAX_QTY}">
        </div>
        <button type="button" class="btn btn-dark btn-lg w-100 add-to-cart" data-id="${id}">Add to Cart</button>
        <p id="added-message" class="mt-3 mb-0" role="status"></p>
      </div>
    </div>`;

async function initProductPage(root) {
  const status = document.getElementById("product-status");
  try {
    const products = await fetchProducts();
    const id = Number(new URLSearchParams(window.location.search).get("id")) || 1;
    const product = products.find((p) => p.id === id);

    if (!product) {
      status.innerHTML = `<p class="fs-5">Product not found.</p><a class="btn btn-dark" href="index.html">Back to the shop</a>`;
      status.removeAttribute("role");
      return;
    }

    document.title = `${product.name} | Sapphire`;
    root.innerHTML = detailHTML(product);
    status.hidden = true;

    const button = root.querySelector(".add-to-cart");
    const qtyInput = root.querySelector("#quantity");
    const message = root.querySelector("#added-message");

    button.addEventListener("click", () => {
      // never trust the number box: fall back to 1 if it is empty, zero or negative
      let qty = parseInt(qtyInput.value, 10);
      if (!Number.isInteger(qty) || qty < 1) {
        qty = 1;
      }
      qty = Math.min(qty, Cart.MAX_QTY);
      qtyInput.value = qty;

      Cart.add(product, qty);
      flashAdded(button);
      message.innerHTML = `${qty} \u00d7 ${escapeHTML(product.name)} added to your cart. <a href="cart.html">View cart</a>`;
    });
  } catch (error) {
    showError(status, error);
  }
}

// ---------------------------------------------------------------- start
const gridEl = document.getElementById("product-grid");
const detailEl = document.getElementById("product-detail");

if (gridEl) {
  initGrid(gridEl);
}
if (detailEl) {
  initProductPage(detailEl);
}
