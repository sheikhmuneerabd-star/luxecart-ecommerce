import express from 'express';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Cart is managed client-side (Redux) — this endpoint is for cross-device sync
router.post('/sync', protect, (req, res) => {
  res.json({ success: true, message: 'Cart synced' });
});

export default router;
