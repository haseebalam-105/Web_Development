const User = require("../models/User");
const bcrypt = require("bcryptjs");
const { adminUser } = require("./seedData");

// deletes every user and creates the default admin again
async function clearUsers() {
  console.log("Refreshing Users");
  const salt = await bcrypt.genSalt(10);
  const password = await bcrypt.hash(adminUser.password, salt);

  await User.deleteMany({});
  await User.create({ name: adminUser.name, email: adminUser.email, password, roles: adminUser.roles });
  console.info("default admin created: " + adminUser.email);
}

module.exports = clearUsers;
