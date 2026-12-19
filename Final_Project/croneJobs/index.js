var cron = require("node-cron");

const clearProducts = require("./clearProducts");
const clearCategories = require("./clearCategories");
const clearUsers = require("./clearUsers");

// every 30 minutes the data is set back to the starting data
// (only runs when the setting "cron" is "true", see config/ and README)
function startCronJobs() {
  console.log("Starting Cron Jobs");
  cron.schedule("*/30 * * * *", async () => {
    try {
      await clearCategories();
      await clearProducts();
      await clearUsers();
    } catch (err) {
      console.error("Cron job failed: " + err.message);
    }
  });
}

module.exports.startCronJobs = startCronJobs;
