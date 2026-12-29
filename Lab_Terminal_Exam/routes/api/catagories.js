var express = require("express");
var router = express.Router();
var Category = require("../../models/Category");
var apiauth = require("../../middlewares/apiauth");
var apiadmin = require("../../middlewares/apiadmin");

const OBJECT_ID = /^[a-f\d]{24}$/i;
const checkId = (req, res, next) =>
  OBJECT_ID.test(req.params.id) ? next() : res.status(400).json({ error: "Invalid Id" });

// reading is public, changing needs an admin token
router.get("/", async function (req, res, next) {
  let catagories = await Category.find().sort({ _id: 1 });
  return res.send(catagories);
});
router.get("/:id", checkId, async function (req, res, next) {
  let category = await Category.findById(req.params.id);
  if (!category) return res.status(404).json({ error: "Category not found" });
  return res.send(category);
});
router.post("/", apiauth, apiadmin, async function (req, res, next) {
  if (!String(req.body.name || "").trim()) return res.status(400).json({ error: "Name is required" });
  try {
    const category = await Category.create({ name: req.body.name, description: req.body.description });
    return res.status(201).send(category);
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ error: "A category with this name already exists" });
    throw err;
  }
});
router.put("/:id", apiauth, apiadmin, checkId, async function (req, res, next) {
  let category = await Category.findById(req.params.id);
  if (!category) return res.status(404).json({ error: "Category not found" });
  if (req.body.name) category.name = req.body.name;
  if (req.body.description !== undefined) category.description = req.body.description;
  await category.save();
  return res.send(category);
});
router.delete("/:id", apiauth, apiadmin, checkId, async function (req, res, next) {
  let category = await Category.findByIdAndDelete(req.params.id);
  if (!category) return res.status(404).json({ error: "Category not found" });
  return res.send("deleted");
});
module.exports = router;
