/* checkout.js - checkout form.
   1. Only a logged-in user can place an order (login gate below).
   2. Regular expressions check the form in the browser (novalidate switches the browser's own checks off).
   3. A valid form is sent to the API: POST /api/orders with the login token. The server checks it again
      and works out the total from the prices in the database. */

// ---------------------------------------------------------------- the rules
const rules = {
  name: {
    // words of letters (an optional dot after a word, e.g. "Dr."), joined by a single space, apostrophe or hyphen; 2-50 characters
    regex: /^(?=.{2,50}$)[A-Za-z]+\.?(?:[ '-][A-Za-z]+\.?)*$/,
    empty: "Please enter your full name.",
    invalid: "Use letters only (spaces, . ' - are allowed), 2 to 50 characters.",
  },
  email: {
    // something@domain.tld  (no spaces, one @, a dot, and a 2+ letter ending)
    regex: /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/,
    empty: "Please enter your email address.",
    invalid: "Enter a valid email address, for example name@example.com.",
  },
  phone: {
    // Pakistani mobile: 03XX-XXXXXXX, 03XXXXXXXXX, +92 3XX XXXXXXX or 0092 3XX XXXXXXX
    regex: /^(?:\+92|0092|0)[- ]?3\d{2}[- ]?\d{7}$/,
    empty: "Please enter your phone number.",
    invalid: "Enter a valid Pakistani mobile number, for example 0300-1234567 or +92 300 1234567.",
  },
  address: {
    // 10-150 characters: letters, numbers, spaces and , . # / ' -   and at least one letter
    regex: /^(?=.*[A-Za-z])[A-Za-z0-9\s,.#\/'-]{10,150}$/,
    empty: "Please enter your delivery address.",
    invalid: "Enter your full address (10 to 150 characters: letters, numbers, spaces and , . # / ' -).",
  },
};

// ---------------------------------------------------------------- helpers
const form = document.getElementById("checkout-form");
const emptyBox = document.getElementById("checkout-empty");
const layout = document.getElementById("checkout-layout");
const summary = document.getElementById("checkout-summary");
const confirmation = document.getElementById("order-confirmation");
const formAlert = document.getElementById("form-alert");
const loginRequired = document.getElementById("login-required");
const placeOrderButton = document.getElementById("place-order");

const escapeHTML = (text) =>
  String(text).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));

// Validate one field. Shows or clears its error and returns true when the value is valid.
function validateField(field) {
  const rule = rules[field.name];
  const value = field.value.trim();
  const errorBox = document.getElementById(`${field.name}-error`);

  let message = "";
  if (value === "") {
    message = rule.empty;
  } else if (!rule.regex.test(value)) {
    message = rule.invalid;
  }

  field.classList.toggle("is-invalid", message !== "");
  field.classList.toggle("is-valid", message === "");
  field.setAttribute("aria-invalid", message !== "" ? "true" : "false");
  errorBox.textContent = message;
  return message === "";
}

// ---------------------------------------------------------------- order summary (map + reduce)
function renderSummary() {
  const items = Cart.getItems();

  if (items.length === 0) {
    layout.hidden = true;
    emptyBox.hidden = confirmation.hidden === false;   // keep it hidden once the order is placed
    return;
  }

  emptyBox.hidden = true;
  layout.hidden = false;
  summary.innerHTML = `
    <ul class="list-unstyled mb-3">
      ${items.map((item) => `
        <li class="d-flex justify-content-between gap-3 py-2 border-bottom">
          <span>${escapeHTML(item.name)} <span class="text-muted">&times; ${item.quantity}</span></span>
          <span class="text-nowrap">${Cart.formatPrice(item.price * item.quantity)}</span>
        </li>`).join("")}
    </ul>
    <div class="d-flex justify-content-between fs-5 fw-semibold">
      <span>Total</span><span>${Cart.formatPrice(Cart.total())}</span>
    </div>
    <a class="small d-inline-block mt-3" href="cart.html">&larr; Edit cart</a>`;
}

// ---------------------------------------------------------------- login gate
// Logged out: show the "please log in" notice and hide the form. Logged in: show the form and fill in the name and email.
function renderGate() {
  const loggedIn = Auth.isLoggedIn();
  loginRequired.hidden = loggedIn;
  form.hidden = !loggedIn;
  if (loggedIn) {
    const user = Auth.getUser();
    const nameField = document.getElementById("name");
    const emailField = document.getElementById("email");
    if (nameField.value === "") nameField.value = user.name;
    if (emailField.value === "") emailField.value = user.email;
  }
}

// ---------------------------------------------------------------- events
const fields = Array.from(form.elements).filter((el) => el.name in rules);

// check a field when the user leaves it, and re-check while typing once it has an error
fields.forEach((field) => {
  field.addEventListener("blur", () => validateField(field));
  field.addEventListener("input", () => {
    if (field.classList.contains("is-invalid")) {
      validateField(field);
    }
  });
});

function showFormAlert(message) {
  formAlert.textContent = message;
  formAlert.hidden = false;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();                       // we decide if the form may go through
  formAlert.hidden = true;

  // validate every field (map, not forEach, so no field is skipped), then look for failures
  const results = fields.map((field) => ({ field, ok: validateField(field) }));
  const firstBad = results.find((r) => !r.ok);

  if (firstBad) {
    firstBad.field.focus();
    return;                                     // invalid: submission is blocked
  }
  if (Cart.count() === 0) {
    showFormAlert("Your cart is empty.");
    return;
  }

  // valid: send the cart and the delivery details to the API. Only ids and quantities are sent;
  // the server looks up the real prices itself.
  const shipping = Object.fromEntries(fields.map((f) => [f.name, f.value.trim()]));
  const items = Cart.getItems().map(({ id, quantity }) => ({ productId: id, quantity }));

  placeOrderButton.disabled = true;
  placeOrderButton.textContent = "Placing order...";

  try {
    const { order } = await apiFetch("/api/orders", { method: "POST", auth: true, body: { items, shipping } });

    confirmation.innerHTML = `
      <h2 class="h3">Thank you, ${escapeHTML(order.shipping.name)}!</h2>
      <p class="fs-5 mb-1">Your order has been placed.</p>
      <p class="mb-1">Order number: <strong id="order-number">${escapeHTML(order.id)}</strong></p>
      <p class="mb-1">Total: <strong>${Cart.formatPrice(order.total)}</strong></p>
      <p class="text-muted">A confirmation will be sent to ${escapeHTML(order.shipping.email)}.</p>
      <a class="btn btn-dark" href="index.html">Continue shopping</a>`;
    confirmation.hidden = false;
    layout.hidden = true;
    Cart.clear();                               // triggers renderSummary(), which keeps the page hidden
  } catch (error) {
    if (error.status === 401) {                 // token missing, expired or invalid: log in again (the cart is kept)
      Auth.logout();
      showFormAlert("Your session has ended. Please log in again to place the order.");
    } else if (error.status === 400 && error.details && !error.details.unknownProductIds) {
      // the server found a problem with a field: show it under that field
      Object.entries(error.details).forEach(([name, message]) => {
        const box = document.getElementById(`${name}-error`);
        const field = document.getElementById(name);
        if (box && field) {
          field.classList.add("is-invalid");
          box.textContent = message;
        }
      });
      showFormAlert(error.message);
    } else {
      showFormAlert(error.message);
    }
  } finally {
    placeOrderButton.disabled = false;
    placeOrderButton.textContent = "Place Order";
  }
});

window.addEventListener("authchange", renderGate);

Cart.onChange(renderSummary);
renderSummary();
renderGate();
