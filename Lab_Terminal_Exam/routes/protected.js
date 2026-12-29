var express = require("express");
var router = express.Router();

/* GET my account (only for logged in users, see checkSessionAuth in app.js) */
router.get("/", function (req, res, next) {
  res.render("site/myaccount");
});

module.exports = router;
