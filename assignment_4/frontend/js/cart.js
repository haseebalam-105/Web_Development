/* cart.js - the shopping cart, shared by every page.
   - The cart lives in an in-memory array (`items`).
   - It is also copied to localStorage after every change, because each page load starts a new
     JavaScript run and would otherwise forget the array when you move from index.html to cart.html.
   - Totals and counts are computed with Array.prototype.reduce, never typed in by hand. */
const Cart = (() => {
  const STORAGE_KEY = "sapphire-cart";
  const MAX_QTY = 99;
  const listeners = [];

  // An item looks like { id, name, price, image, quantity }   (id is the product's id string from the API)
  const isValidItem = (item) =>
    item && typeof item.id === "string" && typeof item.name === "string" &&
    Number.isFinite(item.price) && Number.isInteger(item.quantity) && item.quantity >= 1;

  const load = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      return Array.isArray(saved) ? saved.filter(isValidItem) : [];
    } catch (error) {
      return [];
    }
  };

  let items = load();

  const save = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (error) {
      /* storage can be blocked (private mode): the cart still works for this page */
    }
  };

  const formatPrice = (amount) => `Rs. ${amount.toLocaleString("en-US")}`;
  const clampQty = (qty) => Math.min(MAX_QTY, Math.max(1, Math.floor(Number(qty)) || 1));

  // ----- read -----
  const getItems = () => items.map((item) => ({ ...item }));
  const count = () => items.reduce((sum, item) => sum + item.quantity, 0);
  const total = () => items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // ----- header badge -----
  function updateBadge() {
    const badge = document.getElementById("cart-count");
    const link = document.getElementById("cart-link");
    const n = count();
    if (badge) {
      badge.textContent = n;
    }
    if (link) {
      link.setAttribute("aria-label", `Cart, ${n} ${n === 1 ? "item" : "items"}`);
    }
  }

  function changed() {
    save();
    updateBadge();
    listeners.forEach((listener) => listener(getItems()));
  }

  // ----- write -----
  function add(product, quantity = 1) {
    const qty = clampQty(quantity);
    const existing = items.find((item) => item.id === product.id);
    if (existing) {
      existing.quantity = clampQty(existing.quantity + qty);
    } else {
      items.push({ id: product.id, name: product.name, price: product.price, image: product.image, quantity: qty });
    }
    changed();
  }

  function setQuantity(id, quantity) {
    items = items.map((item) => (item.id === id ? { ...item, quantity: clampQty(quantity) } : item));
    changed();
  }

  function remove(id) {
    items = items.filter((item) => item.id !== id);
    changed();
  }

  function clear() {
    items = [];
    changed();
  }

  const onChange = (listener) => listeners.push(listener);

  // another tab changed the cart: reload it and refresh this page
  window.addEventListener("storage", (event) => {
    if (event.key === STORAGE_KEY) {
      items = load();
      updateBadge();
      listeners.forEach((listener) => listener(getItems()));
    }
  });

  updateBadge();

  return { getItems, count, total, add, setQuantity, remove, clear, onChange, formatPrice, MAX_QTY };
})();
