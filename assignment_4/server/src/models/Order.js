// Order model. Each order belongs to one user and keeps a copy (snapshot) of the name and price
// of every item, so the order stays correct even if the product changes later.
const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1, max: 99 },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    items: { type: [orderItemSchema], validate: (items) => items.length > 0 },
    total: { type: Number, required: true, min: 0 },
    shipping: {
      name: { type: String, required: true },
      email: { type: String, required: true },
      phone: { type: String, required: true },
      address: { type: String, required: true },
    },
    status: { type: String, enum: ["placed", "shipped", "delivered", "cancelled"], default: "placed" },
  },
  { timestamps: true }
);

orderSchema.set("toJSON", {
  transform: (doc, ret) => ({
    id: ret._id.toString(),
    user: ret.user.toString(),
    items: ret.items.map((item) => ({
      productId: item.product.toString(),
      name: item.name,
      price: item.price,
      quantity: item.quantity,
      subtotal: item.price * item.quantity,
    })),
    total: ret.total,
    shipping: ret.shipping,
    status: ret.status,
    createdAt: ret.createdAt,
  }),
});

module.exports = mongoose.model("Order", orderSchema);
