import asyncHandler from 'express-async-handler';
import Order from '../models/orderModel.js';
import Product from '../models/productModel.js';
import { Coupon } from '../models/otherModels.js';
import { sendEmail } from '../utils/email.js';

// @desc  Create order
// @route POST /api/orders
export const createOrder = asyncHandler(async (req, res) => {
  const { items, shippingAddress, paymentMethod, couponCode } = req.body;
  if (!items?.length) { res.status(400); throw new Error('No items in order'); }

  // Validate stock and calculate price
  let itemsPrice = 0;
  const orderItems = [];

  for (const item of items) {
    const product = await Product.findById(item.productId);
    if (!product) { res.status(404); throw new Error(`Product not found: ${item.productId}`); }
    if (product.stock < item.quantity) { res.status(400); throw new Error(`Insufficient stock for ${product.name}`); }

    const price = product.discountPrice > 0 ? product.discountPrice : product.price;
    itemsPrice += price * item.quantity;
    orderItems.push({ product: product._id, name: product.name, image: product.images[0]?.url, price, quantity: item.quantity, variant: item.variant });

    // Decrement stock
    product.stock -= item.quantity;
    product.salesCount += item.quantity;
    await product.save();
  }

  // Apply coupon
  let couponDiscount = 0;
  let couponDoc = null;
  if (couponCode) {
    couponDoc = await Coupon.findOne({ code: couponCode.toUpperCase() });
    if (couponDoc?.isValid() && itemsPrice >= couponDoc.minOrderAmount) {
      couponDiscount = couponDoc.type === 'percentage'
        ? Math.min((itemsPrice * couponDoc.value) / 100, couponDoc.maxDiscount || Infinity)
        : couponDoc.value;
      couponDoc.usedCount += 1;
      await couponDoc.save();
    }
  }

  const shippingPrice = itemsPrice > 5000 ? 0 : 200;
  const taxPrice = Math.round(itemsPrice * 0.05);
  const totalPrice = Math.round(itemsPrice + shippingPrice + taxPrice - couponDiscount);

  const order = await Order.create({
    user: req.user._id,
    items: orderItems,
    shippingAddress,
    paymentMethod,
    coupon: couponDoc?._id,
    couponDiscount,
    itemsPrice,
    shippingPrice,
    taxPrice,
    totalPrice,
    tracking: [{ status: 'pending', message: 'Order placed successfully' }],
  });

  // Send confirmation email
  await sendEmail({
    to: req.user.email,
    subject: `LuxeCart Order Confirmed - ${order.orderNumber}`,
    html: `<h2>Order Confirmed! 🎉</h2><p>Hi ${req.user.name}, your order <strong>${order.orderNumber}</strong> has been placed. Total: PKR ${totalPrice}</p>`,
  });

  res.status(201).json({ success: true, order });
});

// @desc  Get my orders
// @route GET /api/orders/mine
export const getMyOrders = asyncHandler(async (req, res) => {
  const page = Number(req.query.page) || 1;
  const limit = 10;
  const total = await Order.countDocuments({ user: req.user._id });
  const orders = await Order.find({ user: req.user._id })
    .populate('items.product', 'name images slug')
    .sort('-createdAt')
    .skip((page - 1) * limit)
    .limit(limit);
  res.json({ success: true, orders, total, pages: Math.ceil(total / limit), page });
});

// @desc  Get order by ID
// @route GET /api/orders/:id
export const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate('user', 'name email')
    .populate('items.product', 'name images slug');
  if (!order) { res.status(404); throw new Error('Order not found'); }
  if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403); throw new Error('Not authorized');
  }
  res.json({ success: true, order });
});

// @desc  Update order status (admin)
// @route PUT /api/orders/:id/status
export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, message, location } = req.body;
  const order = await Order.findById(req.params.id).populate('user', 'email name');
  if (!order) { res.status(404); throw new Error('Order not found'); }

  order.status = status;
  order.tracking.push({ status, message: message || `Order ${status}`, location });
  if (status === 'delivered') { order.isDelivered = true; order.deliveredAt = new Date(); }

  await order.save();

  await sendEmail({
    to: order.user.email,
    subject: `LuxeCart - Order ${order.orderNumber} Update`,
    html: `<h2>Order Update</h2><p>Hi ${order.user.name}, your order <strong>${order.orderNumber}</strong> is now <strong>${status}</strong>. ${message || ''}</p>`,
  });

  res.json({ success: true, order });
});

// @desc  Request return
// @route POST /api/orders/:id/return
export const requestReturn = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order || order.user.toString() !== req.user._id.toString()) {
    res.status(404); throw new Error('Order not found');
  }
  if (order.status !== 'delivered') { res.status(400); throw new Error('Only delivered orders can be returned'); }

  order.returnRequested = true;
  order.returnReason = req.body.reason;
  order.returnStatus = 'requested';
  await order.save();
  res.json({ success: true, message: 'Return request submitted', order });
});

// @desc  Get all orders (admin)
// @route GET /api/admin/orders
export const getAllOrders = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  const query = status ? { status } : {};
  const total = await Order.countDocuments(query);
  const orders = await Order.find(query)
    .populate('user', 'name email')
    .sort('-createdAt')
    .skip((page - 1) * limit)
    .limit(Number(limit));
  res.json({ success: true, orders, total, pages: Math.ceil(total / limit) });
});

// @desc  Sales analytics (admin)
// @route GET /api/admin/analytics
export const getSalesAnalytics = asyncHandler(async (req, res) => {
  const totalRevenue = await Order.aggregate([
    { $match: { isPaid: true } },
    { $group: { _id: null, total: { $sum: '$totalPrice' } } },
  ]);
  const totalOrders = await Order.countDocuments();
  const pendingOrders = await Order.countDocuments({ status: 'pending' });

  const monthlySales = await Order.aggregate([
    { $match: { isPaid: true, createdAt: { $gte: new Date(new Date().setMonth(new Date().getMonth() - 6)) } } },
    { $group: { _id: { month: { $month: '$createdAt' }, year: { $year: '$createdAt' } }, revenue: { $sum: '$totalPrice' }, orders: { $sum: 1 } } },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ]);

  const topProducts = await Order.aggregate([
    { $unwind: '$items' },
    { $group: { _id: '$items.product', totalSold: { $sum: '$items.quantity' }, revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } } } },
    { $sort: { totalSold: -1 } },
    { $limit: 10 },
    { $lookup: { from: 'products', localField: '_id', foreignField: '_id', as: 'product' } },
    { $unwind: '$product' },
    { $project: { totalSold: 1, revenue: 1, 'product.name': 1, 'product.images': 1 } },
  ]);

  res.json({
    success: true,
    analytics: {
      totalRevenue: totalRevenue[0]?.total || 0,
      totalOrders,
      pendingOrders,
      monthlySales,
      topProducts,
    },
  });
});
