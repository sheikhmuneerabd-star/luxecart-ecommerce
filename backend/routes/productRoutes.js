import express from 'express';
import {
  getProducts, getProductBySlug, getRelatedProducts,
  getRecommendations, createProduct, updateProduct,
  deleteProduct, getFeaturedProducts, getBrands,
} from '../controllers/productController.js';
import { protect, vendor, admin, optionalAuth } from '../middleware/authMiddleware.js';

const router = express.Router();
router.get('/', getProducts);
router.get('/featured', getFeaturedProducts);
router.get('/brands', getBrands);
router.get('/recommendations', optionalAuth, getRecommendations);
router.get('/:slug', optionalAuth, getProductBySlug);
router.get('/:id/related', getRelatedProducts);
router.post('/', protect, vendor, createProduct);
router.put('/:id', protect, vendor, updateProduct);
router.delete('/:id', protect, admin, deleteProduct);

export default router;
