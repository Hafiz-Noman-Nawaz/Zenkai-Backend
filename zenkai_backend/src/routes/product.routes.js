import express from 'express';
import { protect } from '../middleware/auth.middleware.js';
import { admin } from '../middleware/role.middleware.js';
import upload from '../middleware/upload.middleware.js';
import Product from '../models/Product.model.js';

const router = express.Router();

// @desc    Get all products
// @route   GET /api/products
router.get('/', async (req, res) => {
  try {
    const products = await Product.find({}).sort({ createdAt: -1 }); // Newest first
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
});

// @desc    Get single product by ID
// @route   GET /api/products/:id
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (product) {
      res.json(product);
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
});

// @desc    Create a product
// @route   POST /api/products
router.post('/', protect, admin, upload.array('images'), async (req, res) => {
  try {
    const { name, price, description, category, stock } = req.body;
    
    // FIX: Normalize paths to use forward slashes for URL compatibility
    const imagePaths = req.files 
      ? req.files.map(file => `/uploads/${file.filename}`) 
      : [];

    const product = new Product({
      name, 
      price, 
      description, 
      category, 
      stock, 
      images: imagePaths
    });
    
    const createdProduct = await product.save();
    res.status(201).json(createdProduct);
  } catch (error) {
    res.status(500).json({ message: 'Product creation failed', error: error.message });
  }
});

export default router;