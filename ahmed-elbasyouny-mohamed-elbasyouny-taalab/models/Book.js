const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true
    },
    author: {
      type: String,
      required: [true, 'Author is required'],
      trim: true
    },
    genre: {
      type: String,
      default: 'General',
      trim: true
    },
    year: {
      type: Number,
      min: [1400, 'Year looks too old'],
      max: [2100, 'Year looks too far ahead']
    },
    copies: {
      type: Number,
      default: 1,
      min: [0, 'Copies cannot be negative']
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Book', bookSchema);
