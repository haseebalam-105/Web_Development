const mongoose = require("mongoose");

const productSchema = mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 }, // in rupees
    color: { type: String, default: "" },
    department: { type: String, default: "" }, // the name of a Category
    description: { type: String, default: "" },
    image: { type: String, default: "" }, // file name inside public/images/uploaded
  },
  { timestamps: true }
);

const Product = mongoose.models.Product || mongoose.model("Product", productSchema);
module.exports = Product;
