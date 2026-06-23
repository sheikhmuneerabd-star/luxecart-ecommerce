import asyncHandler from 'express-async-handler';
import crypto from 'crypto';
import User from '../models/userModel.js';
import { generateToken } from '../middleware/authMiddleware.js';
import { sendEmail } from '../utils/email.js';

// @desc  Register user
// @route POST /api/users/register
export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  const exists = await User.findOne({ email });
  if (exists) { res.status(400); throw new Error('Email already registered'); }

  const user = await User.create({ name, email, password });
  const token = generateToken(res, user._id);

  res.status(201).json({
    success: true,
    token,
    user: { _id: user._id, name: user.name, email: user.email, role: user.role, avatar: user.avatar },
  });
});

// @desc  Login user
// @route POST /api/users/login
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user || !(await user.matchPassword(password))) {
    res.status(401); throw new Error('Invalid email or password');
  }
  if (!user.isActive) { res.status(403); throw new Error('Account disabled'); }

  const token = generateToken(res, user._id);
  res.json({
    success: true,
    token,
    user: { _id: user._id, name: user.name, email: user.email, role: user.role, avatar: user.avatar },
  });
});

// @desc  Logout
// @route POST /api/users/logout
export const logout = asyncHandler(async (req, res) => {
  res.cookie('token', '', { httpOnly: true, expires: new Date(0) });
  res.json({ success: true, message: 'Logged out successfully' });
});

// @desc  Get profile
// @route GET /api/users/profile
export const getProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
    .populate('wishlist', 'name images price discountPrice')
    .populate('recentlyViewed', 'name images price discountPrice');
  res.json({ success: true, user });
});

// @desc  Update profile
// @route PUT /api/users/profile
export const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const { name, phone, avatar } = req.body;
  if (name) user.name = name;
  if (phone) user.phone = phone;
  if (avatar) user.avatar = avatar;
  const updated = await user.save();
  res.json({ success: true, user: { _id: updated._id, name: updated.name, email: updated.email, phone: updated.phone, avatar: updated.avatar } });
});

// @desc  Add address
// @route POST /api/users/address
export const addAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const { label, street, city, state, zip, country, isDefault } = req.body;
  if (isDefault) user.addresses.forEach(a => (a.isDefault = false));
  user.addresses.push({ label, street, city, state, zip, country, isDefault });
  await user.save();
  res.status(201).json({ success: true, addresses: user.addresses });
});

// @desc  Forgot password
// @route POST /api/users/forgot-password
export const forgotPassword = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  if (!user) { res.status(404); throw new Error('No user with that email'); }

  const token = crypto.randomBytes(32).toString('hex');
  user.resetPasswordToken = crypto.createHash('sha256').update(token).digest('hex');
  user.resetPasswordExpire = Date.now() + 30 * 60 * 1000;
  await user.save();

  const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${token}`;
  await sendEmail({
    to: user.email,
    subject: 'LuxeCart - Reset Your Password',
    html: `<h2>Password Reset</h2><p>Click <a href="${resetUrl}">here</a> to reset your password. Link expires in 30 minutes.</p>`,
  });
  res.json({ success: true, message: 'Password reset email sent' });
});

// @desc  Reset password
// @route PUT /api/users/reset-password/:token
export const resetPassword = asyncHandler(async (req, res) => {
  const hashed = crypto.createHash('sha256').update(req.params.token).digest('hex');
  const user = await User.findOne({ resetPasswordToken: hashed, resetPasswordExpire: { $gt: Date.now() } });
  if (!user) { res.status(400); throw new Error('Invalid or expired token'); }

  user.password = req.body.password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  await user.save();

  const token = generateToken(res, user._id);
  res.json({ success: true, token, message: 'Password reset successful' });
});

// @desc  Get all users (admin)
// @route GET /api/users
export const getAllUsers = asyncHandler(async (req, res) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 20;
  const skip = (page - 1) * limit;
  const total = await User.countDocuments();
  const users = await User.find().select('-password').skip(skip).limit(limit).sort('-createdAt');
  res.json({ success: true, users, total, pages: Math.ceil(total / limit), page });
});
