// const mongoose = require('mongoose');

// // const MONGO_URI = process.env.MONGO_URI || "mongodb+srv://clothioproject:qwert1234@cluster0.pices.mongodb.net/clothio?retryWrites=true&w=majority&appName=Cluster0";
// const MONGO_URI = process.env.MONGO_URI || "mongodb+srv://user1:<db_password>@cluster0.vmg6a.mongodb.net/?appName=Cluster0";

// const connectDB = async () => {
//     try {
//         await mongoose.connect(MONGO_URI, {
//             useNewUrlParser: true,
//             useUnifiedTopology: true
//         });
//         console.log('✅ MongoDB Connected to clothio database');
//     } catch (err) {
//         console.error('❌ MongoDB Connection Error:', err);
//         process.exit(1);
//     }
// };

// module.exports = connectDB;


const mongoose = require("mongoose");

const MONGO_URI =
  process.env.MONGO_URI ||
  "mongodb+srv://clothio:clothio123@cluster0.vmg6a.mongodb.net/clothio?retryWrites=true&w=majority";

const connectDB = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("✅ MongoDB Connected");
  } catch (err) {
    console.error("❌ MongoDB Connection Error:", err.message);
    process.exit(1);
  }
};

module.exports = connectDB;
