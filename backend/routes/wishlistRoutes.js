import express from 'express';
import asyncHandler from 'express-async-handler';
import User from '../models/userModel.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// GET /api/wishlist
router.get('/', protect, asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
    .populate('wishlist', 'name slug images price discountPrice rating numReviews stock');
  res.json({ success: true, wishlist: user.wishlist });
}));

// POST /api/wishlist/:productId  (toggle)
router.post('/:productId', protect, asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const exists = user.wishlist.some(id => id.toString() === req.params.productId);
  if (exists) {
    user.wishlist = user.wishlist.filter(id => id.toString() !== req.params.productId);
  } else {
    user.wishlist.push(req.params.productId);
  }
  await user.save();
  res.json({ success: true, inWishlist: !exists, wishlistCount: user.wishlist.length });
}));

// DELETE /api/wishlist/:productId
router.delete('/:productId', protect, asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  user.wishlist = user.wishlist.filter(id => id.toString() !== req.params.productId);
  await user.save();
  res.json({ success: true, message: 'Wishlist se hata diya' });
}));

export default router;
