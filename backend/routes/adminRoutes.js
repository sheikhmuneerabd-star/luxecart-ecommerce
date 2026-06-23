import express from 'express';
import asyncHandler from 'express-async-handler';
import { getAllOrders, getSalesAnalytics } from '../controllers/orderController.js';
import { protect, admin } from '../middleware/authMiddleware.js';
import { Category } from '../models/otherModels.js';
import Product from '../models/productModel.js';
import User from '../models/userModel.js';

const router = express.Router();

// All admin routes protected
router.use(protect, admin);

// Analytics
router.get('/analytics', getSalesAnalytics);

// Orders
router.get('/orders', getAllOrders);

// Users
router.get('/users', asyncHandler(async (req, res) => {
  const page = Number(req.query.page) || 1;
  const limit = 20;
  const total = await User.countDocuments();
  const users = await User.find()
    .select('-password')
    .skip((page - 1) * limit)
    .limit(limit)
    .sort('-createdAt');
  res.json({ success: true, users, total, pages: Math.ceil(total / limit), page });
}));

// Categories
router.get('/categories', asyncHandler(async (req, res) => {
  const categories = await Category.find().sort('name');
  res.json({ success: true, categories });
}));

router.post('/categories', asyncHandler(async (req, res) => {
  const { name, description, image } = req.body;
  const category = await Category.create({ name, description, image });
  res.status(201).json({ success: true, category });
}));

router.delete('/categories/:id', asyncHandler(async (req, res) => {
  await Category.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'Category delete ho gayi' });
}));

// Inventory - low stock
router.get('/inventory/low-stock', asyncHandler(async (req, res) => {
  const products = await Product.find({ stock: { $lte: 5 }, isPublished: true })
    .select('name sku stock images brand')
    .sort('stock');
  res.json({ success: true, products, count: products.length });
}));

// Summary stats
router.get('/summary', asyncHandler(async (req, res) => {
  const [totalProducts, totalUsers, totalCategories] = await Promise.all([
    Product.countDocuments({ isPublished: true }),
    User.countDocuments(),
    Category.countDocuments(),
  ]);
  res.json({ success: true, totalProducts, totalUsers, totalCategories });
}));

export default router;
