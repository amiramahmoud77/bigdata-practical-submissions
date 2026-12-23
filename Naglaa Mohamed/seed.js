const { connectDB, client } = require('./db');

const initialData = [
  { name: 'Monstera',     emoji: '🌿', price: 350, quantity: 8,  waterEvery: 7  },
  { name: 'Cactus',       emoji: '🌵', price: 120, quantity: 20, waterEvery: 14 },
  { name: 'Aloe Vera',    emoji: '🪴', price: 150, quantity: 15, waterEvery: 10 },
  { name: 'Snake Plant',  emoji: '🌱', price: 200, quantity: 12, waterEvery: 12 },
  { name: 'Peace Lily',   emoji: '🌸', price: 280, quantity: 6,  waterEvery: 5  },
];

async function seed() {
  try {
    const db = await connectDB();
    const collection = db.collection('products');

    await collection.deleteMany({});
    const result = await collection.insertMany(initialData);

    console.log(`🌱 Inserted ${result.insertedCount} plants`);
  } catch (err) {
    console.error('Seed failed:', err.message);
  } finally {
    await client.close();
  }
}

seed();