const Product = require("../models/Product");
const { products } = require("./seedData");

// deletes every product and inserts the starting products again
async function clearProducts() {
  console.log("Refreshing Products");
  await Product.deleteMany({});
  await Product.insertMany(products);
  console.info("products inserted: " + products.length);
}

module.exports = clearProducts;
