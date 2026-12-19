var express = require("express");
var router = express.Router();
var User = require("../../models/User");
const jwt = require("jsonwebtoken");
const _ = require("lodash");
const config = require("config");
const bcrypt = require("bcryptjs");

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// POST /api/auth  { email, password }  ->  200 and the token as text,  400 when email or password is wrong
router.post("/", async function (req, res, next) {
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");

  const user = await User.findOne({ email });
  // the same answer for an unknown email and a wrong password
  const validPassword = user ? await bcrypt.compare(password, user.password) : false;
  if (!user || !validPassword) {
    return res.status(400).json({ error: "Invalid email or password" });
  }

  const token = jwt.sign(
    {
      _id: user._id,
      roles: user.roles,
      name: user.name,
      email: user.email,
    },
    config.get("jwtPrivateKey"),
    { expiresIn: "8h" }
  );

  return res.send(token);
});

// POST /api/auth/register  { name, email, password }  ->  201 (the new user is a customer, never an admin)
router.post("/register", async function (req, res, next) {
  const data = _.pick(req.body, ["name", "email", "password"]);
  const name = String(data.name || "").trim();
  const email = String(data.email || "").trim().toLowerCase();
  const password = String(data.password || "");

  if (name.length < 2) return res.status(400).json({ error: "Name must have at least 2 letters" });
  if (!EMAIL_RE.test(email)) return res.status(400).json({ error: "Enter a valid email address" });
  if (password.length < 6) return res.status(400).json({ error: "Password must have at least 6 characters" });
  if (await User.findOne({ email })) return res.status(409).json({ error: "User with given email already registered" });

  const salt = await bcrypt.genSalt(10);
  const user = await User.create({ name, email, password: await bcrypt.hash(password, salt), roles: ["customer"] });
  return res.status(201).json(_.pick(user, ["_id", "name", "email", "roles"]));
});

module.exports = router;
