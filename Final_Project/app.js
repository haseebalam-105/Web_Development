require("express-async-errors"); // lets Express 4 send errors of async route functions to the error handler
var createError = require("http-errors");
var express = require("express");
var path = require("path");
var fs = require("fs");
var cookieParser = require("cookie-parser");
var logger = require("morgan");
var expressLayouts = require("express-ejs-layouts");
var indexRouter = require("./routes/index");
var protectedRouter = require("./routes/protected");
var sessionAuth = require("./middlewares/sessionAuth");
var superAdminMiddleware = require("./middlewares/super-admin");
var checkSessionAuth = require("./middlewares/checkSessionAuth");
var apiauth = require("./middlewares/apiauth");
var session = require("express-session");
var config = require("config");
var app = express();
app.disable("x-powered-by");

// body parsers: JSON (api) and html forms
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  session({
    secret: config.get("sessionSecret"),
    cookie: { maxAge: 60 * 60 * 1000, httpOnly: true, sameSite: "lax" }, // 1 hour
    resave: false,
    saveUninitialized: false,
  })
);

// cron jobs refresh the data every 30 minutes, only when  "cron": "true"  is set in the config
const { startCronJobs } = require("./croneJobs/index");

// view engine setup
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");
app.use(expressLayouts);
app.locals.formatPrice = (price) => "Rs. " + Number(price).toLocaleString("en-US");
app.locals.user = null; // defaults, sessionAuth sets the real values
app.locals.isAdmin = false;
app.locals.cartCount = 0;

app.use(logger("dev"));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public")));

// the admin panel made with EJS (needs the admin role, see middlewares/super-admin.js)
app.use(
  "/super-admin",
  sessionAuth,
  superAdminMiddleware,
  require("./routes/super-admin/dashbosrd")
);
app.use(
  "/super-admin",
  sessionAuth,
  superAdminMiddleware,
  require("./routes/super-admin/products")
);

// the REST API
app.use("/api/public/products", require("./routes/api/public/products"));
app.use("/api/public/categories", require("./routes/api/public/catagories"));
app.use("/api/categories", require("./routes/api/catagories"));
app.use("/api/products", apiauth, require("./routes/api/products"));
app.use("/api/auth", require("./routes/api/auth"));

// the shop
app.use("/", sessionAuth, indexRouter);
app.use("/my-account", sessionAuth, checkSessionAuth, protectedRouter);
app.use("/", sessionAuth, require("./routes/shop"));

// the admin app (plain JavaScript, no build step) lives in the admin folder
const adminFolder = path.join(__dirname, "admin");
app.use("/admin-assets", express.static(adminFolder));
const sendAdmin = (req, res) => {
  if (!fs.existsSync(path.join(adminFolder, "index.html"))) {
    return res.status(404).send("The admin folder is missing.");
  }
  res.sendFile(path.join(adminFolder, "index.html"));
};
app.get("/admin", sendAdmin);
app.get("/admin/*", sendAdmin);

// catch 404 and forward to error handler
app.use(function (req, res, next) {
  next(createError(404));
});

// error handler
app.use(function (err, req, res, next) {
  const status = err.status || err.statusCode || 500;
  if (status >= 500) console.error(err);

  // the API answers with JSON, the pages with the error page
  if (req.originalUrl.startsWith("/api/")) {
    return res.status(status).json({ error: status >= 500 ? "Something went wrong at server" : err.message });
  }
  res.locals.message = status >= 500 ? "Something went wrong" : err.message;
  // only providing the error details in development
  res.locals.error = req.app.get("env") === "development" ? err : { status };
  res.status(status);
  res.render("error", { layout: "layout" });
});

if (config.has("cron") && config.get("cron") === "true") startCronJobs();
module.exports = app;
