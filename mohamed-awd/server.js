require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const Product = require('./models/Product');
const seedProducts = require('./data/seedProducts');
const productsRouter = require('./routes/products');

const app = express();
const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/shopdb';

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/health', async (req, res) => {
  const dbState = mongoose.connection.readyState;
  if (dbState === 1) {
    return res.status(200).json({ status: 'ok', db: 'connected' });
  }
  return res.status(503).json({ status: 'error', db: 'disconnected' });
});

app.use('/api/products', productsRouter);

// Unknown API routes answer JSON 404 instead of an HTML error page.
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Malformed JSON bodies are a client error (400), not a crash.
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON body' });
  }
  if (err instanceof SyntaxError && 'body' in err) {
    return res.status(400).json({ error: 'Invalid JSON body' });
  }
  console.error(err);
  return res.status(500).json({ error: 'Internal server error' });
});

async function connectWithRetry(uri, attempts = 15, delayMs = 2000) {
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      // eslint-disable-next-line no-await-in-loop
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
      return;
    } catch (err) {
      if (attempt === attempts) throw err;
      console.log(`MongoDB not ready yet (attempt ${attempt}/${attempts}), retrying in 2s...`);
      // eslint-disable-next-line no-await-in-loop
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
}

async function start() {
  await connectWithRetry(MONGO_URI);
  console.log(`Connected to MongoDB: ${MONGO_URI}`);

  // First data: only seed when the collection is empty, so restarts and
  // `docker compose up` on an existing volume never duplicate products.
  const count = await Product.countDocuments();
  if (count === 0) {
    await Product.insertMany(seedProducts);
    console.log(`Seeded ${seedProducts.length} products (empty database)`);
  }

  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err.message);
  process.exit(1);
});
