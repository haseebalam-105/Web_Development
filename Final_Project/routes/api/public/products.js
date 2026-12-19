var express = require("express");
var router = express.Router();
var Product = require("../../../models/Product");

// A public list without login. The small delay is on purpose: it gives the loading
// message in the admin "Store Thunk Example" page something to show.
const DELAY_MS = 1500;

router.get("/", async function (req, res, next) {
  let products = await Product.find().sort({ _id: 1 });
  setTimeout(() => res.send(products), DELAY_MS);
});
module.exports = router;
