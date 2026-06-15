const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const pdfParse = require('pdf-parse');
const Product = require('../models/Product');
const auth = require('../middleware/auth');

// Multer setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

// GET all products (marketplace)
router.get('/', async (req, res) => {
  try {
    const { search } = req.query;
    let query = {};
    if (search) {
      query = {
        $or: [
          { name: { $regex: search, $options: 'i' } },
          { category: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } },
        ]
      };
    }
    const products = await Product.find(query).sort({ createdAt: -1 });
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET single product
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST add product review
router.post('/:id/reviews', auth, async (req, res) => {
  try {
    const { rating, comment } = req.body;
    if (!rating || !comment) {
      return res.status(400).json({ message: 'Rating and comment are required.' });
    }

    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    product.reviews.unshift({
      user: req.user.id,
      userName: req.user.name || 'Customer',
      rating: Number(rating),
      comment,
    });

    await product.save();
    res.status(201).json({ message: 'Review added successfully.', reviews: product.reviews });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST create product (company only)
router.post('/', auth, upload.single('image'), async (req, res) => {
  try {
    if (req.user.role !== 'company') {
      return res.status(403).json({ message: 'Only companies can add products' });
    }
    const { name, category, description, companyName } = req.body;
    const product = new Product({
      name,
      category,
      description,
      companyName,
      company: req.user.id,
      image: req.file ? `/uploads/${req.file.filename}` : null,
    });
    await product.save();
    res.status(201).json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST upload document to product
router.post('/:id/documents', auth, upload.single('file'), async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    if (product.company.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    let extractedText = '';

    // If PDF, extract text
    if (req.file && req.file.mimetype === 'application/pdf') {
      const dataBuffer = fs.readFileSync(req.file.path);
      const pdfData = await pdfParse(dataBuffer);
      extractedText = pdfData.text;
    }

    const doc = {
      filename: req.file ? req.file.filename : null,
      originalName: req.file ? req.file.originalname : req.body.linkUrl,
      fileType: req.file ? (req.file.mimetype === 'application/pdf' ? 'pdf' : 'image') : 'link',
      url: req.file ? `/uploads/${req.file.filename}` : req.body.linkUrl,
      mossIndexed: false,
    };

    product.documents.push(doc);
    await product.save();

    res.status(201).json({ message: 'Document uploaded!', product, extractedText: extractedText.slice(0, 500) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;