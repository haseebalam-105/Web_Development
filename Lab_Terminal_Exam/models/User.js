const mongoose = require("mongoose");

const userSchema = mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true }, // bcrypt hash, never the real password
  roles: [String], // "customer" and/or "admin"
});

const User = mongoose.models.User || mongoose.model("User", userSchema);
module.exports = User;
