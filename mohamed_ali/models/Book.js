const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Book title is required'],
        trim: true,
        maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    author: {
        type: String,
        required: [true, 'Author name is required'],
        trim: true,
    },
    isbn: {
        type: String,
        unique: true,
        sparse: true,
        trim: true,
    },
    publishedYear: {
        type: Number,
        min: [1000, 'Published year must be valid'],
        max: [new Date().getFullYear() + 1, 'Published year cannot be in the future'],
    },
    genre: {
        type: String,
        trim: true,
        default: 'General',
    },
    price: {
        type: Number,
        min: [0, 'Price cannot be negative'],
        default: 0,
    },
    stock: {
        type: Number,
        min: [0, 'Stock cannot be negative'],
        default: 0,
    },
}, { timestamps: true })

const Book = mongoose.model('Book', bookSchema);

module.exports = Book;  
