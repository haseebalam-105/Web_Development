// runs after apiauth: only users with the "admin" role may change data
function apiadmin(req, res, next) {
  if (!req.user || !req.user.roles.includes("admin")) {
    return res.status(403).json({ error: "Access denied. Admins only." });
  }
  next();
}

module.exports = apiadmin;
