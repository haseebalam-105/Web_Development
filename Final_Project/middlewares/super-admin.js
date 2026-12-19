// everything under /super-admin: uses the admin layout and is only for users with the "admin" role
module.exports = async function (req, res, next) {
  res.locals.layout = "super-admin-layout";
  res.locals.title = "Sapphire Admin Panel";

  const user = req.session.user;
  if (!user) {
    req.session.returnTo = req.originalUrl;
    req.flash("danger", "Please login to open the admin panel");
    return res.redirect("/login");
  }
  if (!user.roles || !user.roles.includes("admin")) {
    return res.status(403).render("error", {
      layout: "layout",
      message: "Admins only",
      error: { status: 403, stack: "" },
    });
  }
  next();
};
