require('dotenv').config();

const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Book = require('./models/Book');

const books = [
  {
    title: 'The Old Man and the Sea',
    author: 'Ernest Hemingway',
    genre: 'Fiction',
    year: 1952,
    copies: 4
  },
  {
    title: 'Cosmos',
    author: 'Carl Sagan',
    genre: 'Science',
    year: 1980,
    copies: 2
  },
  {
    title: 'Clean Code',
    author: 'Robert C. Martin',
    genre: 'Technology',
    year: 2008,
    copies: 3
  },
  {
    title: 'The Name of the Rose',
    author: 'Umberto Eco',
    genre: 'Mystery',
    year: 1980,
    copies: 1
  },
  {
    title: 'Sapiens',
    author: 'Yuval Noah Harari',
    genre: 'History',
    year: 2011,
    copies: 5
  },
  {
    title: 'The Alchemist',
    author: 'Paulo Coelho',
    genre: 'Fiction',
    year: 1988,
    copies: 2
  },
  {
    title: 'Thinking, Fast and Slow',
    author: 'Daniel Kahneman',
    genre: 'Psychology',
    year: 2011,
    copies: 2
  }
];

const run = async () => {
  try {
    await connectDB();
    await Book.deleteMany({});
    const inserted = await Book.insertMany(books);
    console.log(`Seed finished: ${inserted.length} books added to ${mongoose.connection.name}`);
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

run();
