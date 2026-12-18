const mongoose = require('mongoose');
const Book = require('../models/Book');

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// @desc    Create a new book
// @route   POST /api/books
const createBook = async (req, res, next) => {
    try {
        const book = await Book.create(req.body);
        res.status(201).json({
            success: true,
            data: book,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get all books (with optional search & pagination)
// @route   GET /api/books
const getBooks = async (req, res, next) => {
    try {
        const { search, genre, page = 1, limit = 10 } = req.query;
        const filter = {};

        if (genre) {
            filter.genre = genre;
        }

        if (search) {
            filter.$or = [
                { title: { $regex: search, $options: 'i' } },
                { author: { $regex: search, $options: 'i' } },
            ];
        }

        const pageNum = Math.max(parseInt(page, 10) || 1, 1);
        const limitNum = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 100);
        const skip = (pageNum - 1) * limitNum;

        const [books, total] = await Promise.all([
            Book.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
            Book.countDocuments(filter),
        ]);

        res.status(200).json({
            success: true,
            count: books.length,
            total,
            page: pageNum,
            totalPages: Math.ceil(total / limitNum),
            data: books,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get single book by ID
// @route   GET /api/books/:id
const getBookById = async (req, res, next) => {
    try {
        const { id } = req.params;
        if (!isValidId(id)) {
            return res.status(400).json({ success: false, message: 'Invalid book ID format' });
        }

        const book = await Book.findById(id);
        if (!book) {
            return res.status(404).json({ success: false, message: 'Book not found' });
        }

        res.status(200).json({
            success: true,
            data: book,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update book by ID
// @route   PUT /api/books/:id  (or PATCH)
const updateBook = async (req, res, next) => {
    try {
        const { id } = req.params;
        if (!isValidId(id)) {
            return res.status(400).json({ success: false, message: 'Invalid book ID format' });
        }

        const book = await Book.findByIdAndUpdate(id, req.body, {
            new: true,
            runValidators: true,
        });

        if (!book) {
            return res.status(404).json({ success: false, message: 'Book not found' });
        }

        res.status(200).json({
            success: true,
            data: book,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete book by ID
// @route   DELETE /api/books/:id
const deleteBook = async (req, res, next) => {
    try {
        const { id } = req.params;
        if (!isValidId(id)) {
            return res.status(400).json({ success: false, message: 'Invalid book ID format' });
        }

        const book = await Book.findByIdAndDelete(id);
        if (!book) {
            return res.status(404).json({ success: false, message: 'Book not found' });
        }

        res.status(200).json({
            success: true,
            message: 'Book deleted successfully',
            data: { id: book._id },
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createBook,
    getBooks,
    getBookById,
    updateBook,
    deleteBook,
};