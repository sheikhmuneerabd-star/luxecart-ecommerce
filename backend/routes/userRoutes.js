// routes/userRoutes.js
import express from 'express';
import {
  register, login, logout, getProfile, updateProfile,
  addAddress, forgotPassword, resetPassword, getAllUsers,
} from '../controllers/userController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();
router.post('/register', register);
router.post('/login', login);
router.post('/logout', logout);
router.post('/forgot-password', forgotPassword);
router.put('/reset-password/:token', resetPassword);
router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);
router.post('/address', protect, addAddress);
router.get('/', protect, admin, getAllUsers);

export default router;
