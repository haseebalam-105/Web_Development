// server.js - connects to MongoDB, then starts listening.
const config = require("./config");
const app = require("./app");
const { connectDB } = require("./db");

async function start() {
  try {
    await connectDB();
    console.log(`Connected to MongoDB: ${config.mongoUri}`);
  } catch (error) {
    console.error(`Could not connect to MongoDB at ${config.mongoUri}\n${error.message}`);
    console.error("Is MongoDB running? Check MONGODB_URI in your .env file.");
    process.exit(1);
  }

  app.listen(config.port, () => {
    console.log(`Server running at http://localhost:${config.port}`);
  });
}

start();
