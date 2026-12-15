// Product model (the data that used to live in products.json).
const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    price: { type: Number, required: true, min: 0 },     // in rupees
    image: { type: String, required: true },
    description: { type: String, default: "" },
  },
  { timestamps: true }
);

// The API shows the MongoDB _id as a plain "id" string and hides internal fields.
productSchema.set("toJSON", {
  transform: (doc, ret) => ({
    id: ret._id.toString(),
    name: ret.name,
    price: ret.price,
    image: ret.image,
    description: ret.description,
  }),
});

module.exports = mongoose.model("Product", productSchema);
