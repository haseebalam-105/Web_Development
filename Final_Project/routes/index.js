var express = require("express");
var router = express.Router();
const User = require("../models/User");
const bcrypt = require("bcryptjs");

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// after login we go back to the page the user wanted (only addresses inside this site)
function takeReturnTo(req) {
  const target = req.session.returnTo;
  req.session.returnTo = null;
  return typeof target === "string" && target.startsWith("/") && !target.startsWith("//") ? target : "/";
}

// a new session id after login, so an old (stolen) session id can not be reused
function regenerateSession(req) {
  return new Promise((resolve, reject) => req.session.regenerate((err) => (err ? reject(err) : resolve())));
}

router.get("/login", function (req, res, next) {
  if (req.session.user) return res.redirect("/");
  return res.render("site/login");
});

router.post("/login", async function (req, res, next) {
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");

  let user = await User.findOne({ email });
  if (!user) {
    req.flash("danger", "User with this email not present");
    return res.redirect("/login");
  }
  const validPassword = await bcrypt.compare(password, user.password);
  if (!validPassword) {
    req.flash("danger", "Invalid Password");
    return res.redirect("/login");
  }

  const returnTo = takeReturnTo(req);
  await regenerateSession(req);
  // only what the pages need goes into the session, never the password hash
  req.session.user = { _id: user._id, name: user.name, email: user.email, roles: user.roles };
  req.flash("success", "Logged in Successfully");
  return res.redirect(returnTo);
});

router.get("/register", function (req, res, next) {
  return res.render("site/register");
});

router.post("/register", async function (req, res, next) {
  const name = String(req.body.name || "").trim();
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");

  if (name.length < 2) {
    req.flash("danger", "Please enter your name (at least 2 letters)");
    return res.redirect("/register");
  }
  if (!EMAIL_RE.test(email)) {
    req.flash("danger", "Please enter a valid email address");
    return res.redirect("/register");
  }
  if (password.length < 6) {
    req.flash("danger", "The password must have at least 6 characters");
    return res.redirect("/register");
  }
  if (await User.findOne({ email })) {
    req.flash("danger", "User with given email already registered");
    return res.redirect("/register");
  }

  // only these fields are taken from the form: nobody can give himself the "admin" role
  const user = new User({ name, email, roles: ["customer"] });
  const salt = await bcrypt.genSalt(10);
  user.password = await bcrypt.hash(password, salt);
  await user.save();

  req.flash("success", "Account created. Please login.");
  return res.redirect("/login");
});

router.get("/logout", async (req, res) => {
  req.session.user = null;
  req.flash("success", "You are logged out");
  return res.redirect("/login");
});

router.get("/contact-us", function (req, res, next) {
  return res.render("site/contact", { layout: "layout" });
});

module.exports = router;
