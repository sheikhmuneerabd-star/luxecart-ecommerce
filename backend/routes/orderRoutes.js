import express from 'express';
import {
  createOrder,
  getMyOrders,
  getOrderById,
  updateOrderStatus,
  requestReturn,
  getAllOrders,
  getSalesAnalytics,
} from '../controllers/orderController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/',               protect,       createOrder);
router.get('/mine',            protect,       getMyOrders);
router.get('/:id',             protect,       getOrderById);
router.post('/:id/return',     protect,       requestReturn);
router.put('/:id/status',      protect, admin, updateOrderStatus);

export default router;
