// npm run seed
// Empties the users, categories and products collections and fills them with the starting data:
// the default admin (admin@admin.com / admin), 3 categories and 16 products.
const config = require("config");
const mongoose = require("mongoose");
const clearUsers = require("./croneJobs/clearUsers");
const clearCategories = require("./croneJobs/clearCategories");
const clearProducts = require("./croneJobs/clearProducts");

async function seed() {
  await mongoose.connect(config.get("db"), { serverSelectionTimeoutMS: 5000 });
  console.log("Connected to " + config.get("db"));
  await clearUsers();
  await clearCategories();
  await clearProducts();
  console.log("Seed finished.");
  await mongoose.disconnect();
}

seed().catch((error) => {
  console.error("Seed failed: " + error.message);
  process.exit(1);
});
