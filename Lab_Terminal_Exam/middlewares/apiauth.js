// API authentication: the browser sends the login token in the header  x-auth-token
const jwt = require("jsonwebtoken");
const config = require("config");
const User = require("../models/User");

async function apiauth(req, res, next) {
  const token = req.header("x-auth-token");
  if (!token) return res.status(401).json({ error: "Access denied. No token provided." });

  let decoded;
  try {
    decoded = jwt.verify(token, config.get("jwtPrivateKey"));
  } catch (err) {
    // wrong signature, damaged or expired token
    return res.status(401).json({ error: "Invalid or expired token. Please login again." });
  }

  const user = await User.findById(decoded._id).select("-password");
  if (!user) return res.status(401).json({ error: "Invalid token: user does not exist." });

  req.user = user;
  next();
}

module.exports = apiauth;
