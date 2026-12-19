// npm test  - needs MongoDB running. Uses config/test.json (database "sapphire_store_test").
process.env.NODE_ENV = "test"; // must be set before "config" is loaded
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const config = require("config");
const mongoose = require("mongoose");

const app = require("../app");
const clearUsers = require("../croneJobs/clearUsers");
const clearCategories = require("../croneJobs/clearCategories");
const clearProducts = require("../croneJobs/clearProducts");

let server, base;
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==", "base64");

before(async () => {
  const db = config.get("db");
  // safety: this test empties the database, so it only runs on a database whose name ends with "_test"
  assert.ok(/_test$/.test(db), "The test database name must end with _test, but it is: " + db);
  await mongoose.connect(db);
  await clearUsers();
  await clearCategories();
  await clearProducts();
  await new Promise((resolve) => (server = app.listen(0, resolve)));
  base = "http://127.0.0.1:" + server.address().port;
});

after(async () => {
  // remove the image files that the tests uploaded
  const folder = path.join(__dirname, "..", "public", "images", "uploaded");
  fs.readdirSync(folder).filter((f) => /^\d+-t\.png$/.test(f)).forEach((f) => fs.unlinkSync(path.join(folder, f)));
  await new Promise((resolve) => server.close(resolve));
  await mongoose.disconnect();
});

const call = async (path, { method = "GET", token, json, form, cookie } = {}) => {
  const headers = {};
  let body;
  if (token) headers["x-auth-token"] = token;
  if (cookie) headers.cookie = cookie;
  if (json) { headers["content-type"] = "application/json"; body = JSON.stringify(json); }
  if (form) body = form;
  const res = await fetch(base + path, { method, headers, body, redirect: "manual" });
  const text = await res.text();
  let data = text;
  try { data = JSON.parse(text); } catch (e) { /* plain text */ }
  return { status: res.status, data, headers: res.headers };
};
const login = async (email, password) => (await call("/api/auth", { method: "POST", json: { email, password } })).data;
const productForm = (fields) => {
  const form = new FormData();
  Object.entries(fields).forEach(([k, v]) => form.append(k, v));
  form.append("image", new Blob([PNG], { type: "image/png" }), "t.png");
  return form;
};

// ---------------------------------------------------------------- API: auth
test("POST /api/auth: 400 for a wrong password and an unknown email, token for the admin", async () => {
  assert.equal((await call("/api/auth", { method: "POST", json: { email: "admin@admin.com", password: "no" } })).status, 400);
  assert.equal((await call("/api/auth", { method: "POST", json: { email: "ghost@x.com", password: "no" } })).status, 400);
  const token = await login("admin@admin.com", "admin");
  assert.equal(token.split(".").length, 3);
});

test("POST /api/auth/register: customer only (roles in the body are ignored), 409 duplicate, 400 weak password", async () => {
  const body = { name: "Test User", email: "user@test.com", password: "secret1", roles: ["admin"] };
  const created = await call("/api/auth/register", { method: "POST", json: body });
  assert.equal(created.status, 201);
  assert.deepEqual(created.data.roles, ["customer"]);
  assert.equal((await call("/api/auth/register", { method: "POST", json: body })).status, 409);
  assert.equal((await call("/api/auth/register", { method: "POST", json: { ...body, email: "o@test.com", password: "1" } })).status, 400);
});

// ---------------------------------------------------------------- API: products
test("/api/products needs a token (401), invalid token is 401", async () => {
  assert.equal((await call("/api/products")).status, 401);
  assert.equal((await call("/api/products", { token: "abc" })).status, 401);
});

test("products: admin can create, read, update (partial) and delete; ids are checked", async () => {
  const admin = await login("admin@admin.com", "admin");
  const list = await call("/api/products", { token: admin });
  assert.equal(list.status, 200);
  assert.equal(list.data.length, 16);

  const created = await call("/api/products", { method: "POST", token: admin, form: productForm({ name: "T Suit", price: "100", color: "Red" }) });
  assert.equal(created.status, 201);
  assert.match(created.data.image, /t\.png$/);

  const id = created.data._id;
  const updated = await call("/api/products/" + id, { method: "PUT", token: admin, form: (() => { const f = new FormData(); f.append("price", "250"); return f; })() });
  assert.equal(updated.data.price, 250);
  assert.equal(updated.data.name, "T Suit"); // fields that were not sent are not erased
  assert.equal(updated.data.image, created.data.image);

  assert.equal((await call("/api/products/xyz", { token: admin })).status, 400);
  assert.equal((await call("/api/products/" + "a".repeat(24), { token: admin })).status, 404);
  assert.equal((await call("/api/products", { method: "POST", token: admin, form: productForm({ price: "5" }) })).status, 400);
  assert.equal((await call("/api/products/" + id, { method: "DELETE", token: admin })).status, 200);
  assert.equal((await call("/api/products/" + id, { token: admin })).status, 404);
});

test("products: a customer can read but not change (403)", async () => {
  const customer = await login("user@test.com", "secret1");
  assert.equal((await call("/api/products", { token: customer })).status, 200);
  assert.equal((await call("/api/products", { method: "POST", token: customer, form: productForm({ name: "x", price: "1" }) })).status, 403);
});

test("products: a file that is not an image is rejected (400)", async () => {
  const admin = await login("admin@admin.com", "admin");
  const form = new FormData();
  form.append("name", "x"); form.append("price", "1");
  form.append("image", new Blob(["hello"], { type: "text/plain" }), "a.txt");
  assert.equal((await call("/api/products", { method: "POST", token: admin, form })).status, 400);
});

// ---------------------------------------------------------------- API: categories + public
test("categories: public read, admin write, duplicate 409", async () => {
  const read = await call("/api/categories");
  assert.equal(read.data.length, 3);
  assert.equal(read.data[0].slug, "3-piece-suits");
  const admin = await login("admin@admin.com", "admin");
  assert.equal((await call("/api/categories", { method: "POST", json: { name: "New One" } })).status, 401);
  const customer = await login("user@test.com", "secret1");
  assert.equal((await call("/api/categories", { method: "POST", token: customer, json: { name: "New One" } })).status, 403);
  assert.equal((await call("/api/categories", { method: "POST", token: admin, json: { name: "New One" } })).status, 201);
  assert.equal((await call("/api/categories", { method: "POST", token: admin, json: { name: "New One" } })).status, 409);
});

test("/api/public/products needs no token", async () => {
  const res = await call("/api/public/products");
  assert.equal(res.status, 200);
  assert.equal(res.data.length, 16);
});

test("unknown /api address answers with JSON 404", async () => {
  const res = await call("/api/nothing");
  assert.equal(res.status, 404);
  assert.ok(res.data.error);
});

// ---------------------------------------------------------------- the shop (pages)
test("shop pages: home lists products, page 3 and unknown category are 404", async () => {
  const home = await call("/");
  assert.equal(home.status, 200);
  assert.match(home.data, /3 Piece - Printed Lawn Suit/);
  assert.equal((await call("/3")).status, 404);
  assert.equal((await call("/category/nope")).status, 404);
  assert.equal((await call("/category/2-piece-suits")).status, 200);
});

test("protected pages redirect to /login; admin session opens /super-admin, customer gets 403", async () => {
  assert.equal((await call("/my-account")).headers.get("location"), "/login");
  assert.equal((await call("/super-admin")).headers.get("location"), "/login");

  const sessionOf = async (email, password) => {
    const res = await call("/login", { method: "POST", form: new URLSearchParams({ email, password }) });
    assert.equal(res.status, 302);
    return res.headers.getSetCookie()[0].split(";")[0];
  };
  const adminCookie = await sessionOf("admin@admin.com", "admin");
  assert.equal((await call("/super-admin", { cookie: adminCookie })).status, 200);
  assert.equal((await call("/super-admin/products", { cookie: adminCookie })).status, 200);

  const customerCookie = await sessionOf("user@test.com", "secret1");
  assert.equal((await call("/my-account", { cookie: customerCookie })).status, 200);
  assert.equal((await call("/super-admin", { cookie: customerCookie })).status, 403);
});
