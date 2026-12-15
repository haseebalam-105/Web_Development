/* cart-page.js - draws the cart on cart.html.
   Everything on the page is built from Cart.getItems(): map() makes the rows,
   Cart.total() / Cart.count() use reduce(). Changing the cart re-renders the page. */

const root = document.getElementById("cart-root");

const rowHTML = ({ id, name, price, image, quantity }) => `
    <li class="cart-item d-flex gap-3 py-3 border-bottom" data-id="${escapeHTML(id)}">
      <a href="product.html?id=${encodeURIComponent(id)}"><img src="${image}" class="cart-thumb" alt=""></a>
      <div class="flex-grow-1">
        <div class="d-flex justify-content-between gap-3">
          <h2 class="h6 mb-1"><a href="product.html?id=${encodeURIComponent(id)}">${escapeHTML(name)}</a></h2>
          <p class="fw-semibold mb-0 text-nowrap">${Cart.formatPrice(price * quantity)}</p>
        </div>
        <p class="small text-muted mb-2">${Cart.formatPrice(price)} each</p>
        <div class="d-flex align-items-center gap-3 flex-wrap">
          <div class="input-group input-group-sm qty-group">
            <button type="button" class="btn btn-outline-dark qty-minus" aria-label="Decrease quantity of ${escapeHTML(name)}">&minus;</button>
            <input type="number" class="form-control text-center qty-input" value="${quantity}" min="1" max="${Cart.MAX_QTY}" aria-label="Quantity of ${escapeHTML(name)}">
            <button type="button" class="btn btn-outline-dark qty-plus" aria-label="Increase quantity of ${escapeHTML(name)}">+</button>
          </div>
          <button type="button" class="btn btn-link btn-sm text-danger p-0 remove-item">Remove</button>
        </div>
      </div>
    </li>`;

// same helper as products.js, repeated so this page does not need to load that file
function escapeHTML(text) {
  return String(text).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
}

function render() {
  const items = Cart.getItems();

  if (items.length === 0) {
    root.innerHTML = `
      <div class="text-center py-5">
        <p class="fs-5">Your cart is empty.</p>
        <a class="btn btn-dark" href="index.html">Continue shopping</a>
      </div>`;
    return;
  }

  const count = Cart.count();
  root.innerHTML = `
    <div class="row g-4 g-lg-5">
      <div class="col-12 col-lg-8">
        <ul class="list-unstyled mb-0 border-top">${items.map(rowHTML).join("")}</ul>
        <div class="d-flex justify-content-between align-items-center mt-3">
          <a href="index.html">&larr; Continue shopping</a>
          <button type="button" class="btn btn-link btn-sm text-danger p-0" id="clear-cart">Clear cart</button>
        </div>
      </div>
      <aside class="col-12 col-lg-4" aria-labelledby="cart-summary-heading">
        <div class="summary-box">
          <h2 class="h5 mb-3" id="cart-summary-heading">Order summary</h2>
          <div class="d-flex justify-content-between mb-2">
            <span>Items</span><span id="cart-items-count">${count}</span>
          </div>
          <div class="d-flex justify-content-between fs-5 fw-semibold border-top pt-3 mt-3">
            <span>Total</span><span id="cart-total">${Cart.formatPrice(Cart.total())}</span>
          </div>
          <a class="btn btn-dark btn-lg w-100 mt-4" href="checkout.html">Proceed to Checkout</a>
        </div>
      </aside>
    </div>`;
}

// one set of listeners on the container handles every row (event delegation)
root.addEventListener("click", (event) => {
  const row = event.target.closest(".cart-item");

  if (event.target.closest("#clear-cart")) {
    Cart.clear();
    return;
  }
  if (!row) {
    return;
  }
  const id = row.dataset.id;
  const current = Cart.getItems().find((item) => item.id === id);

  if (event.target.closest(".remove-item")) {
    Cart.remove(id);
  } else if (event.target.closest(".qty-plus")) {
    Cart.setQuantity(id, current.quantity + 1);
  } else if (event.target.closest(".qty-minus")) {
    // minus never goes below 1: use "Remove" to delete an item
    Cart.setQuantity(id, current.quantity - 1);
  }
});

root.addEventListener("change", (event) => {
  if (event.target.matches(".qty-input")) {
    const id = event.target.closest(".cart-item").dataset.id;
    Cart.setQuantity(id, event.target.value);   // setQuantity fixes empty / 0 / negative / too big values
  }
});

Cart.onChange(render);
render();
