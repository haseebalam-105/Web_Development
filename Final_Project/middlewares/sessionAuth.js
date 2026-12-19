// sets the variables used by the ejs files (user, isAdmin, cartCount) and the flash helper
async function sessionAuth(req, res, next) {
  const user = req.session.user || null;
  res.locals.user = user;
  res.locals.isAdmin = Boolean(user && user.roles && user.roles.includes("admin"));
  res.locals.cartCount = Array.isArray(req.cookies.cart) ? req.cookies.cart.length : 0;

  //set flash function to req;
  //use req.flash("info","message") in a router to set a flash message
  req.flash = function (type, message) {
    req.session.flash = { type, message };
  };
  //if a flash message is set, give it to the view and clear it.
  if (req.session.flash) {
    res.locals.flash = req.session.flash;
    req.session.flash = null;
  }
  next();
}

module.exports = sessionAuth;
