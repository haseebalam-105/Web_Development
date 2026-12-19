const express = require("express");
let Product = require("../../models/Product");
let Category = require("../../models/Category");
const uploadImage = require("../../middlewares/upload");
let router = express.Router();

const OBJECT_ID = /^[a-f\d]{24}$/i;
const formFields = (body) => ({
  name: body.name,
  price: body.price,
  color: body.color,
  department: body.department,
  description: body.description,
});

// GET - list
router.get("/products", async (req, res) => {
  const products = await Product.find({}).sort({ _id: 1 });
  res.render("super-admin/products/list", { products });
});

// GET - render create form
router.get("/products/create", async (req, res) => {
  const categories = await Category.find().sort({ _id: 1 });
  res.render("super-admin/products/create", { categories, product: {} });
});

// POST - handle form submission
router.post("/products/create", uploadImage, async (req, res) => {
  if (req.uploadError) {
    req.flash("danger", req.uploadError);
    return res.redirect("/super-admin/products/create");
  }
  try {
    const newProduct = new Product(formFields(req.body));
    if (req.file) newProduct.image = req.file.filename;
    await newProduct.save();
    req.flash("success", "Product created");
    res.redirect("/super-admin/products");
  } catch (err) {
    if (err.name === "ValidationError") {
      req.flash("danger", "Please check the form: " + err.message);
      return res.redirect("/super-admin/products/create");
    }
    throw err;
  }
});

// GET - render edit form
router.get("/products/edit/:id", async (req, res, next) => {
  if (!OBJECT_ID.test(req.params.id)) return next();
  const product = await Product.findById(req.params.id);
  if (!product) return next();
  const categories = await Category.find().sort({ _id: 1 });
  res.render("super-admin/products/edit", { product, categories });
});

// POST - update product
router.post("/products/edit/:id", uploadImage, async (req, res, next) => {
  if (!OBJECT_ID.test(req.params.id)) return next();
  if (req.uploadError) {
    req.flash("danger", req.uploadError);
    return res.redirect("/super-admin/products/edit/" + req.params.id);
  }
  const updateData = formFields(req.body);
  if (req.file) updateData.image = req.file.filename;
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, updateData, { runValidators: true });
    if (!product) return next();
    req.flash("success", "Product updated");
    res.redirect("/super-admin/products");
  } catch (err) {
    if (err.name === "ValidationError" || err.name === "CastError") {
      req.flash("danger", "Please check the form: " + err.message);
      return res.redirect("/super-admin/products/edit/" + req.params.id);
    }
    throw err;
  }
});

// POST - delete (a form button, not a link, so that a link on another website can not delete products)
router.post("/products/delete/:id", async (req, res, next) => {
  if (!OBJECT_ID.test(req.params.id)) return next();
  await Product.findByIdAndDelete(req.params.id);
  req.flash("success", "Product deleted");
  res.redirect("/super-admin/products");
});

module.exports = router;
