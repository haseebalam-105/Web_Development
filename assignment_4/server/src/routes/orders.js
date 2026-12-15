// Orders: every route here needs a logged-in user (requireAuth runs first).
const express = require("express");
const Product = require("../models/Product");
const Order = require("../models/Order");
const requireAuth = require("../middleware/auth");
const { validateItems, validateShipping, OBJECT_ID_RE } = require("../utils/validation");

const router = express.Router();
router.use(requireAuth);

// POST /api/orders  ->  201 {order} | 400 invalid cart/shipping | 401 not logged in
// Body: { items: [{ productId, quantity }], shipping: { name, email, phone, address } }
router.post("/", async (req, res) => {
  const { items, shipping } = req.body || {};

  const itemsError = validateItems(items);
  if (itemsError) {
    return res.status(400).json({ error: itemsError });
  }
  const shippingErrors = validateShipping(shipping);
  if (Object.keys(shippingErrors).length > 0) {
    return res.status(400).json({ error: "Validation failed.", details: shippingErrors });
  }

  // the same product sent twice becomes one line with the quantities added
  const quantities = new Map();
  items.forEach(({ productId, quantity }) => {
    quantities.set(productId, Math.min(99, (quantities.get(productId) || 0) + quantity));
  });

  // Prices come from the DATABASE. The client's idea of a price is never trusted.
  const products = await Product.find({ _id: { $in: [...quantities.keys()] } });
  const found = new Set(products.map((p) => p.id));
  const missing = [...quantities.keys()].filter((id) => !found.has(id));
  if (missing.length > 0) {
    return res.status(400).json({ error: "Some products in your cart no longer exist.", details: { unknownProductIds: missing } });
  }

  const orderItems = products.map((p) => ({ product: p._id, name: p.name, price: p.price, quantity: quantities.get(p.id) }));
  const total = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const order = await Order.create({
    user: req.user._id,                                   // tied to the logged-in user
    items: orderItems,
    total,
    shipping: {
      name: shipping.name.trim(),
      email: shipping.email.trim(),
      phone: shipping.phone.trim(),
      address: shipping.address.trim(),
    },
  });

  res.status(201).json({ order });
});

// GET /api/orders  ->  200 the logged-in user's orders, newest first
router.get("/", async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.status(200).json(orders);
});

// GET /api/orders/:id  ->  200 | 400 | 404 (also 404 when the order belongs to someone else)
router.get("/:id", async (req, res) => {
  if (!OBJECT_ID_RE.test(req.params.id)) {
    return res.status(400).json({ error: "Invalid order id." });
  }
  const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
  if (!order) {
    return res.status(404).json({ error: "Order not found." });
  }
  res.status(200).json(order);
});

module.exports = router;
