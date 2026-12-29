// /api/products   (app.js puts apiauth in front: every route needs a valid token)
var express = require("express");
var router = express.Router();
var Product = require("../../models/Product");
const uploadImage = require("../../middlewares/upload");
const apiadmin = require("../../middlewares/apiadmin");

const OBJECT_ID = /^[a-f\d]{24}$/i;
const checkId = (req, res, next) =>
  OBJECT_ID.test(req.params.id) ? next() : res.status(400).json({ error: "Invalid Id" });

// only these fields may be set from outside
const fieldsOf = (body) => ({
  name: body.name,
  price: body.price,
  color: body.color,
  department: body.department,
  description: body.description,
});

router.get("/", async function (req, res, next) {
  let products = await Product.find().sort({ _id: 1 });
  return res.send(products);
});

router.get("/:id", checkId, async function (req, res, next) {
  let product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ error: "Product not found" });
  return res.send(product);
});

router.post("/", apiadmin, uploadImage, async function (req, res, next) {
  if (req.uploadError) return res.status(400).json({ error: req.uploadError });
  let product = new Product(fieldsOf(req.body));
  if (req.file) product.image = req.file.filename;
  try {
    await product.save();
  } catch (err) {
    if (err.name === "ValidationError") return res.status(400).json({ error: err.message });
    throw err;
  }
  res.status(201).send(product);
});

router.put("/:id", apiadmin, checkId, uploadImage, async function (req, res, next) {
  if (req.uploadError) return res.status(400).json({ error: req.uploadError });
  let product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ error: "Product not found" });

  const fields = fieldsOf(req.body);
  Object.keys(fields).forEach((key) => {
    if (fields[key] !== undefined) product[key] = fields[key]; // fields that were not sent stay as they are
  });
  if (req.file) product.image = req.file.filename; // a new image only when one was uploaded
  try {
    await product.save();
  } catch (err) {
    if (err.name === "ValidationError") return res.status(400).json({ error: err.message });
    throw err;
  }
  return res.send(product);
});

router.delete("/:id", apiadmin, checkId, async function (req, res, next) {
  let product = await Product.findByIdAndDelete(req.params.id);
  if (!product) return res.status(404).json({ error: "Product not found" });
  return res.send("deleted");
});

module.exports = router;
