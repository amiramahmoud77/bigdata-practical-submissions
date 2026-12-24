// Seed script: replaces the products collection with the first data.
// Run with: npm run seed
require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('../models/Product');
const seedProducts = require('../data/seedProducts');

async function main() {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/shopdb';
  await mongoose.connect(uri);
  await Product.deleteMany({});
  await Product.insertMany(seedProducts);
  const count = await Product.countDocuments();
  console.log(`Seeded ${count} products into MongoDB (${uri})`);
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
