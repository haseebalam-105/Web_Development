// config.js - reads settings from environment variables (.env file) in one place.
require("dotenv").config();

const config = {
  port: Number(process.env.PORT) || 3000,
  mongoUri: process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/sapphire_store",
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "2h",
  // frontend addresses that may call the API from another port (e.g. VS Code Live Server)
  corsOrigins: (process.env.CORS_ORIGINS || "http://127.0.0.1:5500,http://localhost:5500")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
  logRequests: process.env.LOG_REQUESTS !== "false",
};

// The secret signs every login token, so the server refuses to start without a proper one.
if (!config.jwtSecret || config.jwtSecret.length < 16) {
  console.error("JWT_SECRET is missing or too short. Copy .env.example to .env and set a long random value.");
  process.exit(1);
}

module.exports = config;
