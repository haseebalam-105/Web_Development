// User model. Only the bcrypt HASH of the password is stored, never the password itself.
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 50 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
    passwordHash: { type: String, required: true },
  },
  { timestamps: true }
);

// What leaves the server: id, name, email. Never the hash.
userSchema.set("toJSON", {
  transform: (doc, ret) => ({ id: ret._id.toString(), name: ret.name, email: ret.email }),
});

module.exports = mongoose.model("User", userSchema);
