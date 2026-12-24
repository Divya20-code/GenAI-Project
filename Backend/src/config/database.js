const mongoose = require("mongoose");

async function connectToDB() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to DB");
    console.log("Host:", mongoose.connection.host);
console.log("Database:", mongoose.connection.name);
  } catch (err) {
    console.error("DB connection failed:", err);
    process.exit(1);
  }
}

module.exports = connectToDB;