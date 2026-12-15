// app.js - builds the Express application (no listening here, so tests can reuse it).
const path = require("path");
const express = require("express");
const cors = require("cors");
const config = require("./config");
const requestLogger = require("./middleware/requestLogger");
const { notFound, errorHandler } = require("./middleware/errorHandler");

const app = express();
app.disable("x-powered-by");

app.use(requestLogger);                                   // 1. log every request
app.use(cors({ origin: (origin, done) => done(null, !origin || config.corsOrigins.includes(origin)) }));
app.use(express.json({ limit: "50kb" }));                 // 2. read JSON bodies into req.body

// ----- REST API -----
app.get("/api/health", (req, res) => res.status(200).json({ status: "ok" }));
app.use("/api/products", require("./routes/products"));
app.use("/api/auth", require("./routes/auth"));
app.use("/api/orders", require("./routes/orders"));
app.use("/api", notFound);                                // any other /api address -> 404 JSON

// ----- the frontend (HTML, CSS, JS, images) is served by the same server -----
app.use(express.static(path.join(__dirname, "..", "..", "frontend")));

app.use(errorHandler);                                    // always last

module.exports = app;
