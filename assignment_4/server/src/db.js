// db.js - connects Mongoose to MongoDB.
const mongoose = require("mongoose");
const config = require("./config");

async function connectDB(uri = config.mongoUri) {
  mongoose.set("strictQuery", true);
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  return mongoose.connection;
}

const disconnectDB = () => mongoose.disconnect();

module.exports = { connectDB, disconnectDB };
