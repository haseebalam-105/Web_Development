// Accounts: register, login, and "who am I".
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const config = require("../config");
const User = require("../models/User");
const requireAuth = require("../middleware/auth");
const { validateRegister, EMAIL_RE } = require("../utils/validation");

const router = express.Router();
const BCRYPT_ROUNDS = 10;
// a real hash, compared against when the email is unknown, so "no such user" takes as long as "wrong password"
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password-1", BCRYPT_ROUNDS);

const signToken = (user) => jwt.sign({ sub: user.id }, config.jwtSecret, { expiresIn: config.jwtExpiresIn });

// POST /api/auth/register  ->  201 {user, token} | 400 invalid data | 409 email already used
router.post("/register", async (req, res) => {
  const errors = validateRegister(req.body);
  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ error: "Validation failed.", details: errors });
  }

  const email = req.body.email.trim().toLowerCase();
  if (await User.exists({ email })) {
    return res.status(409).json({ error: "An account with this email already exists." });
  }

  const passwordHash = await bcrypt.hash(req.body.password, BCRYPT_ROUNDS);   // salted + hashed, the password itself is never stored
  const user = await User.create({ name: req.body.name.trim(), email, passwordHash });

  res.status(201).json({ user, token: signToken(user) });
});

// POST /api/auth/login  ->  200 {user, token} | 400 missing fields | 401 wrong email or password
router.post("/login", async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== "string" || typeof password !== "string" || !EMAIL_RE.test(email.trim()) || password === "") {
    return res.status(400).json({ error: "Email and password are required." });
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() });
  const matches = await bcrypt.compare(password, user ? user.passwordHash : DUMMY_HASH);

  // same message for "unknown email" and "wrong password" so the API does not reveal which emails exist
  if (!user || !matches) {
    return res.status(401).json({ error: "Invalid email or password." });
  }

  res.status(200).json({ user, token: signToken(user) });
});

// GET /api/auth/me  ->  200 {user} | 401 (protected route)
router.get("/me", requireAuth, (req, res) => {
  res.status(200).json({ user: req.user });
});

module.exports = router;
