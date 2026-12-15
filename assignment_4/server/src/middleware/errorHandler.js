// Last middleware in the chain: turns every error into a JSON response with a sensible status code.

// Unknown /api/... address -> 404
function notFound(req, res) {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
}

// Express recognises an error handler by its 4 parameters.
function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }
  // bad JSON in the request body
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Request body is not valid JSON." });
  }
  // body bigger than the limit
  if (err.type === "entity.too.large") {
    return res.status(413).json({ error: "Request body is too large." });
  }
  // Mongoose: invalid value for a field (e.g. a bad id) or a rule of the schema broken
  if (err.name === "CastError" || err.name === "ValidationError") {
    return res.status(400).json({ error: "Invalid data.", details: err.message });
  }
  // MongoDB unique index (duplicate email created at the same moment by two requests)
  if (err.code === 11000) {
    return res.status(409).json({ error: "That value is already in use." });
  }

  console.error(err);                                    // full detail stays in the server log
  res.status(500).json({ error: "Something went wrong on the server." });
}

module.exports = { notFound, errorHandler };
