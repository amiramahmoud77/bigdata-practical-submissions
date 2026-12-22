require('dotenv').config();
const path = require('path');
const express = require('express');
const mongoose = require('mongoose');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const Student = mongoose.model('Student', new mongoose.Schema({
  name:  { type: String, required: true, trim: true },
  age:   { type: Number, required: true, min: 16, max: 60 },
  level: { type: Number, required: true, min: 1, max: 4 },
  gpa:   { type: Number, required: true, min: 0, max: 4 }
}));

// First data: added only when the collection is empty
const firstStudents = [
  { name: 'Ahmed Ali',     age: 20, level: 2, gpa: 3.2 },
  { name: 'Mona Hassan',   age: 21, level: 3, gpa: 3.7 },
  { name: 'Omar Khaled',   age: 19, level: 1, gpa: 2.9 },
  { name: 'Sara Mahmoud',  age: 22, level: 4, gpa: 3.5 },
  { name: 'Youssef Adel',  age: 20, level: 2, gpa: 3.0 }
];

// Sends errors from async routes to the error handler
const wrap = fn => (req, res, next) => fn(req, res).catch(next);

function checkId(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: 'Wrong id' });
  }
  next();
}

app.get('/api/students', wrap(async (req, res) => {
  res.json(await Student.find());
}));

app.post('/api/students', wrap(async (req, res) => {
  const student = await Student.create(req.body || {});
  res.status(201).json(student);
}));

app.patch('/api/students/:id', checkId, wrap(async (req, res) => {
  const student = await Student.findByIdAndUpdate(
    req.params.id, req.body || {}, { new: true, runValidators: true });
  if (!student) return res.status(404).json({ error: 'Student not found' });
  res.json(student);
}));

app.delete('/api/students/:id', checkId, wrap(async (req, res) => {
  const student = await Student.findByIdAndDelete(req.params.id);
  if (!student) return res.status(404).json({ error: 'Student not found' });
  res.json({ message: 'Student deleted' });
}));

// Error handler
app.use((err, req, res, next) => {
  const bad = ['ValidationError', 'CastError'].includes(err.name) || err.status === 400;
  res.status(bad ? 400 : 500).json({ error: bad ? 'Invalid or missing data' : 'Server error' });
});

async function start() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');
  if (await Student.countDocuments() === 0) {
    await Student.insertMany(firstStudents);
    console.log('Added 5 students');
  }
  const port = process.env.PORT || 3000;
  app.listen(port, () => console.log(`Server running on http://localhost:3000`));
}

start().catch(err => {
  console.error('Could not start:', err.message);
  process.exit(1);
});
