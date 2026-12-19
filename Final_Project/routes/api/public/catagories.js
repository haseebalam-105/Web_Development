var express = require("express");
var router = express.Router();
var Category = require("../../../models/Category");

router.get("/", async function (req, res, next) {
  let catagories = await Category.find().sort({ _id: 1 });
  res.send(catagories);
});
module.exports = router;
