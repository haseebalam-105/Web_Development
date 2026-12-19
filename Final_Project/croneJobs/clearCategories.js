const Category = require("../models/Category");
const { categories } = require("./seedData");

// deletes every category and inserts the starting categories again
async function clearCategories() {
  console.log("Refreshing Categories");
  await Category.deleteMany({});
  for (const category of categories) {
    await Category.create(category); // create() so the slug is generated
  }
  console.info("categories inserted: " + categories.length);
}

module.exports = clearCategories;
