// Custom middleware #1: logs every request when the response is finished.
// Example line:  2026-12-12T07:40:01.120Z  POST /api/orders -> 201 (14 ms)
const config = require("../config");

function requestLogger(req, res, next) {
  if (!config.logRequests) {
    return next();
  }
  const startedAt = process.hrtime.bigint();

  // "finish" fires after the response has been sent, so the status code is known
  res.on("finish", () => {
    const ms = Number(process.hrtime.bigint() - startedAt) / 1e6;
    console.log(`${new Date().toISOString()}  ${req.method} ${req.originalUrl} -> ${res.statusCode} (${ms.toFixed(0)} ms)`);
  });

  next();
}

module.exports = requestLogger;
