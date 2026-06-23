import express from 'express';
import asyncHandler from 'express-async-handler';
import { Review } from '../models/otherModels.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// GET /api/reviews/product/:productId
router.get('/product/:productId', asyncHandler(async (req, res) => {
  const reviews = await Review.find({ product: req.params.productId, isApproved: true })
    .populate('user', 'name avatar')
    .sort('-createdAt');
  res.json({ success: true, reviews });
}));

// POST /api/reviews
router.post('/', protect, asyncHandler(async (req, res) => {
  const { productId, rating, title, comment, images } = req.body;
  const existing = await Review.findOne({ product: productId, user: req.user._id });
  if (existing) {
    res.status(400);
    throw new Error('Aap pehle hi is product ka review de chuke hain');
  }
  const review = await Review.create({
    product: productId,
    user: req.user._id,
    rating,
    title,
    comment,
    images,
  });
  await review.populate('user', 'name avatar');
  res.status(201).json({ success: true, review });
}));

// DELETE /api/reviews/:id
router.delete('/:id', protect, asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) { res.status(404); throw new Error('Review nahi mila'); }
  if (review.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403); throw new Error('Permission nahi hai');
  }
  await review.deleteOne();
  res.json({ success: true, message: 'Review delete ho gaya' });
}));

export default router;
