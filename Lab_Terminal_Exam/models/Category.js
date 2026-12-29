const mongoose = require("mongoose");

const slugify = (text) =>
  String(text)
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const categorySchema = mongoose.Schema({
  name: { type: String, required: true, trim: true, unique: true },
  description: { type: String, default: "" },
  slug: { type: String, unique: true },
});

// the slug is the part used in the address, e.g. /category/3-piece-suits
categorySchema.pre("validate", function (next) {
  if (this.name) this.slug = slugify(this.name);
  next();
});

const Category = mongoose.models.Category || mongoose.model("Category", categorySchema);
module.exports = Category;
