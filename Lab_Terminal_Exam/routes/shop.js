var express = require("express");
var router = express.Router();
var Product = require("../models/Product");
const Category = require("../models/Category");

const PAGE_SIZE = 12;
const OBJECT_ID = /^[a-f\d]{24}$/i;

// The cart is a cookie that holds a list of product ids. The same id twice means quantity 2.
function readCart(req) {
  const cart = Array.isArray(req.cookies.cart) ? req.cookies.cart : [];
  return cart.filter((id) => typeof id === "string" && OBJECT_ID.test(id)).slice(0, 200);
}
function saveCart(res, cart) {
  res.cookie("cart", cart, { httpOnly: true, sameSite: "lax", maxAge: 7 * 24 * 60 * 60 * 1000 });
}
// back to the page where the button was clicked (only if it is a page of this site)
function backTo(req, fallback) {
  try {
    const ref = new URL(req.get("Referer"));
    if (ref.host === req.get("host")) return ref.pathname + ref.search;
  } catch (e) {
    /* no referer */
  }
  return fallback;
}

router.get("/cart", async function (req, res, next) {
  const cart = readCart(req);
  const products = await Product.find({ _id: { $in: cart } });

  // one line per product with its quantity
  const lines = [...new Set(cart)]
    .map((id) => {
      const product = products.find((p) => p.id === id);
      return product ? { product, quantity: cart.filter((c) => c === id).length } : null;
    })
    .filter(Boolean);

  const total = lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0);
  res.render("site/cart", { lines, total });
});

//Product added to cart

router.get("/add-cart/:id", async function (req, res, next) {
  if (!OBJECT_ID.test(req.params.id) || !(await Product.exists({ _id: req.params.id }))) {
    req.flash("danger", "That product does not exist");
    return res.redirect("/");
  }
  const cart = readCart(req);
  cart.push(req.params.id);
  saveCart(res, cart);
  req.flash("success", "Product Added To Cart");
  res.redirect(backTo(req, "/"));
});

// removes one piece (or the whole line with ?all=1)
router.get("/remove-cart/:id", function (req, res, next) {
  let cart = readCart(req);
  if (req.query.all) {
    cart = cart.filter((id) => id !== req.params.id);
  } else {
    const index = cart.indexOf(req.params.id);
    if (index !== -1) cart.splice(index, 1);
  }
  saveCart(res, cart);
  res.redirect("/cart");
});

router.get("/clear-cart", function (req, res, next) {
  saveCart(res, []);
  req.flash("success", "Cart is empty now");
  res.redirect("/cart");
});

// shows the products of one category, 12 per page:  /category/3-piece-suits  or  /category/3-piece-suits/2
router.get("/category/:slug/:page(\\d+)?", async function (req, res, next) {
  const category = await Category.findOne({ slug: req.params.slug });
  if (!category) return next(); // goes to the 404 page

  const page = Math.max(1, Number(req.params.page) || 1);
  const filter = { department: category.name };
  const products = await Product.find(filter).sort({ _id: 1 }).skip((page - 1) * PAGE_SIZE).limit(PAGE_SIZE);
  const totalPages = Math.max(1, Math.ceil((await Product.countDocuments(filter)) / PAGE_SIZE));
  if (page > totalPages) return next();

  return res.render("site/homepage", {
    pagetitle: category.name,
    products,
    page,
    totalPages,
    baseUrl: "/category/" + category.slug,
    categories: await Category.find().sort({ _id: 1 }),
    activeSlug: category.slug,
  });
});

// home page with all products, 12 per page:  /  or  /2
router.get("/:page(\\d+)?", async function (req, res, next) {
  const page = Math.max(1, Number(req.params.page) || 1);
  const products = await Product.find().sort({ _id: 1 }).skip((page - 1) * PAGE_SIZE).limit(PAGE_SIZE);
  const totalPages = Math.max(1, Math.ceil((await Product.countDocuments()) / PAGE_SIZE));
  if (page > totalPages) return next();

  return res.render("site/homepage", {
    pagetitle: "Our Collection",
    products,
    page,
    totalPages,
    baseUrl: "",
    categories: await Category.find().sort({ _id: 1 }),
    activeSlug: "",
  });
});

module.exports = router;
