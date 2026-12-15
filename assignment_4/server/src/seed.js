// seed.js - copies the products from data/products.json into MongoDB.
//   npm run seed           adds any product that is not in the database yet (safe to run again)
//   npm run seed -- --reset   empties the products collection first
const config = require("./config");
const { connectDB, disconnectDB } = require("./db");
const Product = require("./models/Product");
const products = require("../data/products.json");

async function seed() {
  await connectDB();
  if (process.argv.includes("--reset")) {
    await Product.deleteMany({});
    console.log("Products collection emptied.");
  }
  let added = 0;
  for (const product of products) {
    const result = await Product.updateOne({ name: product.name }, { $setOnInsert: product }, { upsert: true });
    added += result.upsertedCount;
  }
  console.log(`Seed finished: ${added} added, ${await Product.countDocuments()} products in the database (${config.mongoUri}).`);
  await disconnectDB();
}

seed().catch((error) => {
  console.error("Seed failed:", error.message);
  process.exit(1);
});
