require('dotenv').config();
const express = require('express');
const { ObjectId } = require('mongodb');
const { connectDB } = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;
let db;

app.use(express.json());
app.use(express.static('public'));

const isBadNumber = (v) => v === '' || isNaN(v) || Number(v) < 0;

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// get all products
app.get('/api/products', async (req, res) => {
  try {
    const products = await db.collection('products').find().toArray();
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

// CREATE: 
app.post('/api/products', async (req, res) => {
  try {
    const { name, emoji, price, quantity, waterEvery } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Name is required' });
    }
    if (isBadNumber(price)) {
      return res.status(400).json({ error: 'Price must be a positive number' });
    }
    if (isBadNumber(quantity)) {
      return res.status(400).json({ error: 'Quantity must be a positive number' });
    }

    const newPlant = {
      name: name.trim(),
      emoji: emoji || '🪴',
      price: Number(price),
      quantity: Number(quantity),
      waterEvery: Number(waterEvery) || 7,
    };

    const result = await db.collection('products').insertOne(newPlant);
    res.status(201).json({ _id: result.insertedId, ...newPlant });
  } catch (err) {
    res.status(500).json({ error: 'Failed to add plant' });
  }
});

// UPDATE: 
app.patch('/api/products/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid ID' });
    }

    const { name, emoji, price, quantity, waterEvery } = req.body;
    const updates = {};

    if (name !== undefined) {
      if (!String(name).trim()) {
        return res.status(400).json({ error: 'Name cannot be empty' });
      }
      updates.name = String(name).trim();
    }
    if (emoji !== undefined) updates.emoji = emoji || '🪴';
    if (price !== undefined) {
      if (isBadNumber(price)) {
        return res.status(400).json({ error: 'Price must be a positive number' });
      }
      updates.price = Number(price);
    }
    if (quantity !== undefined) {
      if (isBadNumber(quantity)) {
        return res.status(400).json({ error: 'Quantity must be a positive number' });
      }
      updates.quantity = Number(quantity);
    }
    if (waterEvery !== undefined) updates.waterEvery = Number(waterEvery) || 7;

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: 'Nothing to update' });
    }

    const result = await db
      .collection('products')
      .updateOne({ _id: new ObjectId(id) }, { $set: updates });

    if (result.matchedCount === 0) {
      return res.status(404).json({ error: 'Plant not found' });
    }

    const updated = await db
      .collection('products')
      .findOne({ _id: new ObjectId(id) });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update plant' });
  }
});

// DELETE: 
app.delete('/api/products/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid ID' });
    }

    const result = await db
      .collection('products')
      .deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return res.status(404).json({ error: 'Plant not found' });
    }

    res.json({ message: 'Plant deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete plant' });
  }
});

const initialData = [
  { name: 'Monstera',    emoji: '🌿', price: 350, quantity: 8,  waterEvery: 7  },
  { name: 'Cactus',      emoji: '🌵', price: 120, quantity: 20, waterEvery: 14 },
  { name: 'Aloe Vera',   emoji: '🪴', price: 150, quantity: 15, waterEvery: 10 },
  { name: 'Snake Plant', emoji: '🌱', price: 200, quantity: 12, waterEvery: 12 },
  { name: 'Peace Lily',  emoji: '🌸', price: 280, quantity: 6,  waterEvery: 5  },
];

connectDB()
  .then(async (database) => {
    db = database;

    
    const count = await db.collection('products').countDocuments();
    if (count === 0) {
      await db.collection('products').insertMany(initialData);
      console.log('🌱 Seeded initial plants');
    }

    app.listen(PORT, () => {
      console.log(` Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
  });