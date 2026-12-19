const express = require("express");
const Product = require("../../models/Product");
const Category = require("../../models/Category");
const User = require("../../models/User");
let router = express.Router();

router.get("/", async (req, res) => {
  const [products, categories, users] = await Promise.all([
    Product.countDocuments(),
    Category.countDocuments(),
    User.countDocuments(),
  ]);
  return res.render("super-admin/dashboard", { stats: { products, categories, users } });
});

module.exports = router;
