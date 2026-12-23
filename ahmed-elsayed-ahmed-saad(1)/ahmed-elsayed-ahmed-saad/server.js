require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/expenses_db';

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const Expense = mongoose.model('Expense', new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  amount: { type: Number, required: true, min: 0 },
  category: { type: String, required: true, trim: true },
  date: { type: Date, default: Date.now }
}));

// Reject ids that are not valid MongoDB ObjectIds
app.param('id', (req, res, next, id) => {
  if (!/^[a-f\d]{24}$/i.test(id)) return res.status(400).json({ error: 'Wrong id' });
  next();
});

// Keep only the allowed fields from the request body
function pick(body = {}) {
  const data = {};
  for (const key of ['name', 'amount', 'category', 'date']) {
    if (body[key] !== undefined) data[key] = body[key];
  }
  return data;
}

app.get('/api/expenses', async (req, res) => {
  res.json(await Expense.find().sort({ date: -1, _id: -1 }));
});

app.post('/api/expenses', async (req, res) => {
  const data = pick(req.body);
  if (data.date === '') delete data.date;
  res.status(201).json(await Expense.create(data));
});

app.patch('/api/expenses/:id', async (req, res) => {
  const item = await Expense.findByIdAndUpdate(req.params.id, pick(req.body), { new: true, runValidators: true });
  if (!item) return res.status(404).json({ error: 'Item not found' });
  res.json(item);
});

app.delete('/api/expenses/:id', async (req, res) => {
  const item = await Expense.findByIdAndDelete(req.params.id);
  if (!item) return res.status(404).json({ error: 'Item not found' });
  res.json({ message: 'Deleted' });
});

// Express 4 does not catch async errors by itself
for (const layer of app._router.stack) {
  if (!layer.route) continue;
  for (const l of layer.route.stack) {
    const fn = l.handle;
    l.handle = (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
  }
}

app.use((err, req, res, next) => {
  if (err.name === 'ValidationError' || err.name === 'CastError' || err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Missing or invalid data' });
  }
  console.error(err);
  res.status(500).json({ error: 'Server error' });
});

async function start() {
  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB');
  if (await Expense.countDocuments() === 0) {
    await Expense.insertMany([
      { name: 'Groceries', amount: 450, category: 'Food', date: '2026-12-15' },
      { name: 'Metro card', amount: 120, category: 'Transport', date: '2026-12-17' },
      { name: 'Electricity bill', amount: 300, category: 'Bills', date: '2026-12-20' }
    ]);
    console.log('First data added');
  }
  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
}

start().catch(err => { console.error('Start failed:', err.message); process.exit(1); });
