import asyncHandler from 'express-async-handler';
import Order from '../models/orderModel.js';
import { sendEmail } from '../utils/email.js';

// @desc  Place Cash on Delivery order
// @route POST /api/payment/cod/place
export const placeCODOrder = asyncHandler(async (req, res) => {
  const { orderId } = req.body;

  const order = await Order.findById(orderId).populate('user', 'name email phone');
  if (!order) { res.status(404); throw new Error('Order not found'); }

  if (order.user._id.toString() !== req.user._id.toString()) {
    res.status(403); throw new Error('Not authorized');
  }

  if (order.paymentMethod !== 'cod') {
    res.status(400); throw new Error('Order payment method is not COD');
  }

  // COD orders are confirmed but not pre-paid
  order.status = 'confirmed';
  order.tracking.push({
    status: 'confirmed',
    message: 'Cash on Delivery order confirmed. Pay when your order arrives.',
  });

  await order.save();

  // Send COD confirmation email
  await sendEmail({
    to: order.user.email,
    subject: `LuxeCart — COD Order Confirmed #${order.orderNumber}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #C9A96E;">Order Confirmed! 🎉</h2>
        <p>Hi <strong>${order.user.name}</strong>,</p>
        <p>Your Cash on Delivery order <strong>#${order.orderNumber}</strong> has been confirmed.</p>
        <div style="background: #f5f5f5; padding: 16px; border-radius: 8px; margin: 16px 0;">
          <p><strong>Order Total:</strong> PKR ${order.totalPrice.toLocaleString()}</p>
          <p><strong>Payment:</strong> Cash on Delivery</p>
          <p><strong>Delivery Address:</strong> ${order.shippingAddress.street}, ${order.shippingAddress.city}</p>
        </div>
        <p>Please keep <strong>PKR ${order.totalPrice.toLocaleString()}</strong> ready at the time of delivery.</p>
        <p>Expected delivery: <strong>3-5 business days</strong></p>
        <p style="color: #888; font-size: 12px;">You can track your order at luxecart.com/orders/${order._id}</p>
      </div>
    `,
  });

  res.json({
    success: true,
    message: 'COD order confirmed successfully',
    order: {
      _id: order._id,
      orderNumber: order.orderNumber,
      totalPrice: order.totalPrice,
      status: order.status,
      paymentMethod: 'cod',
    },
  });
});

// @desc  Confirm COD payment received (delivery agent / admin)
// @route PUT /api/payment/cod/confirm/:orderId
export const confirmCODPayment = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.orderId).populate('user', 'name email');
  if (!order) { res.status(404); throw new Error('Order not found'); }
  if (order.paymentMethod !== 'cod') { res.status(400); throw new Error('Not a COD order'); }

  order.isPaid = true;
  order.paymentResult = {
    id: `COD-${Date.now()}`,
    status: 'cash_collected',
    paidAt: new Date(),
  };
  order.status = 'delivered';
  order.isDelivered = true;
  order.deliveredAt = new Date();
  order.tracking.push({
    status: 'delivered',
    message: 'Order delivered and cash collected successfully.',
  });

  await order.save();

  // Send delivery confirmation email
  await sendEmail({
    to: order.user.email,
    subject: `LuxeCart — Order Delivered #${order.orderNumber}`,
    html: `
      <h2>Order Delivered! 📦</h2>
      <p>Hi ${order.user.name}, your order <strong>#${order.orderNumber}</strong> has been delivered.</p>
      <p>Thank you for shopping with LuxeCart!</p>
      <p>We'd love to hear your feedback. Please leave a review on your purchased items.</p>
    `,
  });

  res.json({ success: true, message: 'COD payment confirmed and order marked as delivered', order });
});

// @desc  Get COD orders summary (admin)
// @route GET /api/payment/cod/summary
export const getCODSummary = asyncHandler(async (req, res) => {
  const pendingCOD = await Order.find({ paymentMethod: 'cod', isPaid: false, status: { $nin: ['cancelled', 'refunded'] } })
    .populate('user', 'name phone')
    .select('orderNumber totalPrice status shippingAddress createdAt user')
    .sort('-createdAt');

  const totalPendingAmount = pendingCOD.reduce((sum, o) => sum + o.totalPrice, 0);

  res.json({
    success: true,
    pendingOrders: pendingCOD.length,
    totalPendingAmount,
    orders: pendingCOD,
  });
});
