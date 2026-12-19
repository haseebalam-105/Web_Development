// protects a page: only a logged in user may continue, everybody else is sent to /login
async function checkSessionAuth(req, res, next) {
  if (!req.session.user) {
    req.session.returnTo = req.originalUrl; // after login we come back here
    req.flash("danger", "You need to login for this route");
    return res.redirect("/login");
  }
  next();
}

module.exports = checkSessionAuth;
