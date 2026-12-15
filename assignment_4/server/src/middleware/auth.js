// Custom middleware #2: the authentication check.
// A protected route reads the token from the header  Authorization: Bearer <token>,
// verifies its signature and expiry, loads the user, and puts it on req.user.
// Anything wrong -> 401 Unauthorized and the route handler never runs.
const jwt = require("jsonwebtoken");
const config = require("../config");
const User = require("../models/User");

function unauthorized(res, message) {
  res.set("WWW-Authenticate", "Bearer");
  return res.status(401).json({ error: message });
}

async function requireAuth(req, res, next) {
  const header = req.get("Authorization") || "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    return unauthorized(res, "Authentication required. Send the header: Authorization: Bearer <token>.");
  }

  let payload;
  try {
    payload = jwt.verify(token, config.jwtSecret);      // throws if tampered with or expired
  } catch (error) {
    const message = error.name === "TokenExpiredError" ? "Your session has expired. Please log in again." : "Invalid token.";
    return unauthorized(res, message);
  }

  const user = await User.findById(payload.sub);        // the account may have been deleted since
  if (!user) {
    return unauthorized(res, "Invalid token.");
  }

  req.user = user;
  next();
}

module.exports = requireAuth;
