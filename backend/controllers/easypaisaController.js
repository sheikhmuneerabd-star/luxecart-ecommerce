import crypto from 'crypto';
import asyncHandler from 'express-async-handler';

// ─── Easypaisa Configuration ──────────────────────────────────────────────────
const EASYPAISA_CONFIG = {
  storeId: process.env.EASYPAISA_STORE_ID,
  hashKey: process.env.EASYPAISA_HASH_KEY,
  returnUrl: process.env.EASYPAISA_RETURN_URL || 'http://localhost:5000/api/payment/easypaisa/callback',
  // Sandbox
  sandboxUrl: 'https://easypaystg.easypaisa.com.pk/easypay/Index.jsf',
  // Live
  liveUrl: 'https://easypay.easypaisa.com.pk/easypay/Index.jsf',
};

// Generate Easypaisa hash
const generateEasypaisaHash = (params, hashKey) => {
  const sortedKeys = Object.keys(params).sort();
  const hashString = sortedKeys.map(k => `${k}=${params[k]}`).join('&');
  return crypto.createHmac('sha256', hashKey).update(hashString).digest('base64');
};

// @desc  Initiate Easypaisa payment (Web Checkout)
// @route POST /api/payment/easypaisa/initiate
export const initiateEasypaisa = asyncHandler(async (req, res) => {
  const { amount, orderId, customerEmail, customerMobile } = req.body;

  if (!amount || !orderId) {
    res.status(400);
    throw new Error('Amount and Order ID are required');
  }

  const isLive = process.env.NODE_ENV === 'production';
  const orderRef = `LC${Date.now()}${orderId.toString().slice(-4)}`;
  const dateTime = new Date().toISOString().slice(0, 19).replace('T', ' ');

  const params = {
    amount: amount.toFixed(2),
    orderRefNum: orderRef,
    paymentMethod: 'InitialRequest',
    postBackURL: EASYPAISA_CONFIG.returnUrl,
    storeId: EASYPAISA_CONFIG.storeId,
    timeStamp: dateTime,
    autoRedirect: '0',
    mobileNum: customerMobile || '',
    emailAddr: customerEmail || '',
    merchantPaymentMethod: '',
    recurringPayment: '0',
    selectedBank: '',
    tokenExpiry: '',
    token: '',
  };

  const hash = generateEasypaisaHash(params, EASYPAISA_CONFIG.hashKey);

  const gatewayUrl = isLive ? EASYPAISA_CONFIG.liveUrl : EASYPAISA_CONFIG.sandboxUrl;

  res.json({
    success: true,
    gatewayUrl,
    params: { ...params, hash },
    orderRef,
    message: 'Redirect to Easypaisa with POST form',
  });
});

// @desc  Easypaisa callback
// @route POST /api/payment/easypaisa/callback
export const easypaisaCallback = asyncHandler(async (req, res) => {
  const data = req.body;

  // Verify hash
  const receivedHash = data.hash;
  const paramsToHash = { ...data };
  delete paramsToHash.hash;

  const expectedHash = generateEasypaisaHash(paramsToHash, EASYPAISA_CONFIG.hashKey);

  if (receivedHash !== expectedHash) {
    return res.redirect(`${process.env.FRONTEND_URL}/payment-failed?reason=hash_mismatch`);
  }

  // Status: 0000 = success
  if (data.status === '0000' || data.responseCode === '0000') {
    const orderRef = data.orderRefNum;
    // Extract our orderId from orderRef (LC + timestamp + last4 of orderId)
    try {
      const Order = (await import('../models/orderModel.js')).default;
      const order = await Order.findOne({ orderNumber: { $regex: orderRef.slice(-4) } });
      if (order) {
        order.isPaid = true;
        order.paymentResult = {
          id: data.transactionId || orderRef,
          status: 'completed',
          paidAt: new Date(),
        };
        order.status = 'confirmed';
        order.tracking.push({
          status: 'confirmed',
          message: `Payment received via Easypaisa. Txn: ${data.transactionId}`,
        });
        await order.save();
      }
    } catch (err) {
      console.error('Easypaisa order update error:', err);
    }

    return res.redirect(`${process.env.FRONTEND_URL}/order-success/${data.orderRefNum}`);
  } else {
    return res.redirect(`${process.env.FRONTEND_URL}/payment-failed?code=${data.responseCode}&reason=${data.responseMessage || 'Payment failed'}`);
  }
});

// @desc  Easypaisa OTC (Over The Counter) — Customer pays at Easypaisa shop
// @route POST /api/payment/easypaisa/otc
export const easypaisaOTC = asyncHandler(async (req, res) => {
  const { amount, orderId, customerMobile } = req.body;

  if (!customerMobile || !amount || !orderId) {
    res.status(400);
    throw new Error('Mobile number, amount, and order ID required');
  }

  const mobileRegex = /^(03[0-9]{2})[0-9]{7}$/;
  if (!mobileRegex.test(customerMobile)) {
    res.status(400);
    throw new Error('Invalid mobile number format (e.g. 03001234567)');
  }

  // Generate payment token for OTC
  const token = crypto.randomBytes(16).toString('hex').toUpperCase();
  const expiryDate = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

  res.json({
    success: true,
    paymentToken: token,
    expiryDate,
    amount,
    instructions: [
      `Visit any Easypaisa shop or use Easypaisa app`,
      `Select "Bill Payment" or "Mobile Top-up"`,
      `Enter Token: ${token}`,
      `Pay PKR ${amount}`,
      `Your order will be confirmed within 30 minutes`,
    ],
    message: 'OTC payment token generated successfully',
  });
});
