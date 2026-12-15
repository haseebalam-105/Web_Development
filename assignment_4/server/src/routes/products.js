// Products: public routes (no login needed).
const express = require("express");
const Product = require("../models/Product");
const { OBJECT_ID_RE } = require("../utils/validation");

const router = express.Router();

// GET /api/products  ->  200 + array of all products
router.get("/", async (req, res) => {
  const products = await Product.find().sort({ _id: 1 });
  res.status(200).json(products);
});

// GET /api/products/:id  ->  200 product | 400 bad id | 404 not found
router.get("/:id", async (req, res) => {
  if (!OBJECT_ID_RE.test(req.params.id)) {
    return res.status(400).json({ error: "Invalid product id." });
  }
  const product = await Product.findById(req.params.id);
  if (!product) {
    return res.status(404).json({ error: "Product not found." });
  }
  res.status(200).json(product);
});

module.exports = router;
