import express from 'express';
import asyncHandler from 'express-async-handler';
import { Coupon } from '../models/otherModels.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

// POST /api/coupons/validate
router.post('/validate', protect, asyncHandler(async (req, res) => {
  const { code, orderAmount } = req.body;
  const coupon = await Coupon.findOne({ code: code?.toUpperCase() });

  if (!coupon || !coupon.isValid()) {
    res.status(400);
    throw new Error('Coupon invalid ya expire ho chuka hai');
  }
  if (orderAmount < coupon.minOrderAmount) {
    res.status(400);
    throw new Error(`Minimum order amount PKR ${coupon.minOrderAmount} hona chahiye`);
  }

  const discount = coupon.type === 'percentage'
    ? Math.min((orderAmount * coupon.value) / 100, coupon.maxDiscount || Infinity)
    : coupon.value;

  res.json({
    success: true,
    discount: Math.round(discount),
    coupon: {
      code: coupon.code,
      type: coupon.type,
      value: coupon.value,
      description: coupon.description,
    },
  });
}));

// GET /api/coupons  (admin)
router.get('/', protect, admin, asyncHandler(async (req, res) => {
  const coupons = await Coupon.find().sort('-createdAt');
  res.json({ success: true, coupons });
}));

// POST /api/coupons  (admin)
router.post('/', protect, admin, asyncHandler(async (req, res) => {
  const coupon = await Coupon.create(req.body);
  res.status(201).json({ success: true, coupon });
}));

// DELETE /api/coupons/:id  (admin)
router.delete('/:id', protect, admin, asyncHandler(async (req, res) => {
  await Coupon.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'Coupon delete ho gaya' });
}));

export default router;
