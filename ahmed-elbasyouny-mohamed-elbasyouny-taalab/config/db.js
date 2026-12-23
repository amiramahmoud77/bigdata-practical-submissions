const mongoose = require('mongoose');

const connectDB = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ahmed_lab';
  await mongoose.connect(uri);
  console.log(`MongoDB connected to database: ${mongoose.connection.name}`);
};

module.exports = connectDB;
