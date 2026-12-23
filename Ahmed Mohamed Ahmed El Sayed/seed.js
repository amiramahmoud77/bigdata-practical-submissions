const { MongoClient } = require('mongodb');

async function seed() {
  const client = new MongoClient('mongodb://127.0.0.1:27017');
  await client.connect();
  const col = client.db('my_database').collection('books');

  await col.deleteMany({}); // يمسح القديم عشان منكررش الداتا
  await col.insertMany([
    { title: 'The Alchemist', author: 'Paulo Coelho', year: 1988 },
    { title: '1984', author: 'George Orwell', year: 1949 },
    { title: 'Atomic Habits', author: 'James Clear', year: 2018 },
  ]);

  console.log('Seed done');
  await client.close();
}

seed();