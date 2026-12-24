const express = require('express');
const Product = require('../models/Product');

const router = express.Router();

// A MongoDB ObjectId is 24 hexadecimal characters. Anything else is a
// malformed id and must be answered with 400 (never a crash / 500).
const OBJECT_ID_RE = /^[0-9a-fA-F]{24}$/;

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

/**
 * Validate product fields.
 * - full mode (POST): every field is required.
 * - partial mode (PATCH): only the fields present in the body are checked,
 *   but at least one valid field must be present.
 * Returns { error } on failure or { data } with cleaned values.
 * An important field that is empty / missing / the wrong type is a 400.
 */
function validateProduct(body, { partial = false } = {}) {
  if (!isPlainObject(body)) {
    return { error: 'Request body must be a JSON object' };
  }

  const data = {};

  const checkName = 'name' in body;
  const checkPrice = 'price' in body;
  const checkCategory = 'category' in body;
  const checkStock = 'stock' in body;

  if (!partial && (!checkName || !checkPrice || !checkCategory || !checkStock)) {
    const missing = [];
    if (!checkName) missing.push('name');
    if (!checkPrice) missing.push('price');
    if (!checkCategory) missing.push('category');
    if (!checkStock) missing.push('stock');
    return { error: `${missing.join(', ')} field(s) are required` };
  }

  if (partial && !checkName && !checkPrice && !checkCategory && !checkStock) {
    return { error: 'At least one field (name, price, category, stock) is required' };
  }

  if (checkName) {
    if (typeof body.name !== 'string' || body.name.trim() === '') {
      return { error: 'name is required and must not be empty' };
    }
    if (body.name.trim().length > 100) {
      return { error: 'name must be at most 100 characters' };
    }
    data.name = body.name.trim();
  }

  if (checkPrice) {
    const price = typeof body.price === 'string' && body.price.trim() !== '' ? Number(body.price) : body.price;
    if (typeof price !== 'number' || !Number.isFinite(price) || price <= 0) {
      return { error: 'price is required and must be a number greater than 0' };
    }
    data.price = Math.round(price * 100) / 100;
  }

  if (checkCategory) {
    if (typeof body.category !== 'string' || body.category.trim() === '') {
      return { error: 'category is required and must not be empty' };
    }
    if (body.category.trim().length > 50) {
      return { error: 'category must be at most 50 characters' };
    }
    data.category = body.category.trim();
  }

  if (checkStock) {
    const stock = typeof body.stock === 'string' && body.stock.trim() !== '' ? Number(body.stock) : body.stock;
    if (typeof stock !== 'number' || !Number.isInteger(stock) || stock < 0) {
      return { error: 'stock is required and must be a whole number of 0 or more' };
    }
    data.stock = stock;
  }

  return { data };
}

// GET /api/products -> 200, all products
router.get('/', async (req, res, next) => {
  try {
    const products = await Product.find().sort({ _id: 1 });
    res.status(200).json(products);
  } catch (err) {
    next(err);
  }
});

// GET /api/products/:id -> 200 | 400 malformed id | 404 not found
router.get('/:id', async (req, res, next) => {
  try {
    if (!OBJECT_ID_RE.test(req.params.id)) {
      return res.status(400).json({ error: 'Invalid product id' });
    }
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    return res.status(200).json(product);
  } catch (err) {
    return next(err);
  }
});

// POST /api/products -> 201 | 400 empty/invalid required field
router.post('/', async (req, res, next) => {
  try {
    const { error, data } = validateProduct(req.body, { partial: false });
    if (error) {
      return res.status(400).json({ error });
    }
    const product = await Product.create(data);
    return res.status(201).json(product);
  } catch (err) {
    return next(err);
  }
});

// PATCH /api/products/:id -> 200 | 400 malformed id or invalid field | 404 not found
router.patch('/:id', async (req, res, next) => {
  try {
    if (!OBJECT_ID_RE.test(req.params.id)) {
      return res.status(400).json({ error: 'Invalid product id' });
    }
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    const { error, data } = validateProduct(req.body, { partial: true });
    if (error) {
      return res.status(400).json({ error });
    }
    Object.assign(product, data);
    await product.save();
    return res.status(200).json(product);
  } catch (err) {
    return next(err);
  }
});

// DELETE /api/products/:id -> 200 | 400 malformed id | 404 not found
router.delete('/:id', async (req, res, next) => {
  try {
    if (!OBJECT_ID_RE.test(req.params.id)) {
      return res.status(400).json({ error: 'Invalid product id' });
    }
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    await product.deleteOne();
    return res.status(200).json({ message: 'Product deleted', product });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
