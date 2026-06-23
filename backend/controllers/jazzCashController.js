import crypto from 'crypto';
import asyncHandler from 'express-async-handler';

// ─── JazzCash Configuration ───────────────────────────────────────────────────
const JAZZCASH_CONFIG = {
  merchantId: process.env.JAZZCASH_MERCHANT_ID,
  password: process.env.JAZZCASH_PASSWORD,
  integritySalt: process.env.JAZZCASH_INTEGRITY_SALT,
  returnUrl: process.env.JAZZCASH_RETURN_URL || 'http://localhost:5000/api/payment/jazzcash/callback',
  // Sandbox URL (testing)
  sandboxUrl: 'https://sandbox.jazzcash.com.pk/CustomerPortal/transactionmanagement/merchantform/',
  // Live URL (production)
  liveUrl: 'https://payments.jazzcash.com.pk/CustomerPortal/transactionmanagement/merchantform/',
};

// Generate secure hash for JazzCash
const generateJazzCashHash = (params, salt) => {
  // Sort keys alphabetically and create string
  const sortedKeys = Object.keys(params).sort();
  const hashString = salt + '&' + sortedKeys.map(k => params[k]).join('&');
  return crypto.createHmac('sha256', salt).update(hashString).digest('hex').toUpperCase();
};

// @desc  Initiate JazzCash payment
// @route POST /api/payment/jazzcash/initiate
export const initiateJazzCash = asyncHandler(async (req, res) => {
  const { amount, orderId, customerEmail, customerMobile } = req.body;

  if (!amount || !orderId) {
    res.status(400);
    throw new Error('Amount and Order ID are required');
  }

  const isLive = process.env.NODE_ENV === 'production';
  const dateTime = new Date().toISOString().replace(/[-:T.Z]/g, '').slice(0, 14);
  const expiryDateTime = new Date(Date.now() + 3600000).toISOString().replace(/[-:T.Z]/g, '').slice(0, 14);

  const params = {
    pp_Version: '1.1',
    pp_TxnType: 'MWALLET',
    pp_Language: 'EN',
    pp_MerchantID: JAZZCASH_CONFIG.merchantId,
    pp_SubMerchantID: '',
    pp_Password: JAZZCASH_CONFIG.password,
    pp_BankID: 'TBANK',
    pp_ProductID: 'RETL',
    pp_TxnRefNo: `T${dateTime}${orderId.toString().slice(-4)}`,
    pp_Amount: Math.round(amount * 100).toString(), // Amount in paisa
    pp_TxnCurrency: 'PKR',
    pp_TxnDateTime: dateTime,
    pp_BillReference: `LuxeCart-${orderId}`,
    pp_Description: `LuxeCart Order #${orderId}`,
    pp_TxnExpiryDateTime: expiryDateTime,
    pp_ReturnURL: JAZZCASH_CONFIG.returnUrl,
    pp_SecureHash: '',
    ppmpf_1: customerEmail || '',
    ppmpf_2: customerMobile || '',
    ppmpf_3: '',
    ppmpf_4: '',
    ppmpf_5: '',
  };

  // Remove pp_SecureHash before hashing
  delete params.pp_SecureHash;

  // Generate secure hash
  const secureHash = generateJazzCashHash(params, JAZZCASH_CONFIG.integritySalt);
  params.pp_SecureHash = secureHash;

  const gatewayUrl = isLive ? JAZZCASH_CONFIG.liveUrl : JAZZCASH_CONFIG.sandboxUrl;

  res.json({
    success: true,
    gatewayUrl,
    params,
    message: 'Redirect user to JazzCash gateway with these params',
  });
});

// @desc  JazzCash payment callback (return URL)
// @route POST /api/payment/jazzcash/callback
export const jazzCashCallback = asyncHandler(async (req, res) => {
  const callbackData = req.body;

  // Verify hash
  const receivedHash = callbackData.pp_SecureHash;
  const paramsToHash = { ...callbackData };
  delete paramsToHash.pp_SecureHash;

  const expectedHash = generateJazzCashHash(paramsToHash, JAZZCASH_CONFIG.integritySalt);

  if (receivedHash !== expectedHash) {
    return res.redirect(`${process.env.FRONTEND_URL}/payment-failed?reason=invalid_hash`);
  }

  // Response codes: 000 = Success
  if (callbackData.pp_ResponseCode === '000') {
    const orderId = callbackData.pp_BillReference?.replace('LuxeCart-', '');

    // Update order as paid
    try {
      const Order = (await import('../models/orderModel.js')).default;
      await Order.findByIdAndUpdate(orderId, {
        isPaid: true,
        'paymentResult.id': callbackData.pp_TxnRefNo,
        'paymentResult.status': 'completed',
        'paymentResult.paidAt': new Date(),
        status: 'confirmed',
        $push: {
          tracking: {
            status: 'confirmed',
            message: `Payment received via JazzCash. Txn: ${callbackData.pp_TxnRefNo}`,
          },
        },
      });
    } catch (err) {
      console.error('Order update failed:', err);
    }

    return res.redirect(`${process.env.FRONTEND_URL}/order-success/${callbackData.pp_BillReference?.replace('LuxeCart-', '')}`);
  } else {
    return res.redirect(`${process.env.FRONTEND_URL}/payment-failed?code=${callbackData.pp_ResponseCode}&reason=${callbackData.pp_ResponseMessage}`);
  }
});

// @desc  JazzCash Mobile Account (direct API — for advanced integration)
// @route POST /api/payment/jazzcash/mobile
export const jazzCashMobileAccount = asyncHandler(async (req, res) => {
  const { mobileNumber, amount, orderId, cnic } = req.body;

  if (!mobileNumber || !amount || !orderId) {
    res.status(400);
    throw new Error('Mobile number, amount, and order ID are required');
  }

  // Validate Pakistani mobile number
  const mobileRegex = /^(03[0-9]{2})[0-9]{7}$/;
  if (!mobileRegex.test(mobileNumber)) {
    res.status(400);
    throw new Error('Invalid Pakistani mobile number format (e.g. 03001234567)');
  }

  const dateTime = new Date().toISOString().replace(/[-:T.Z]/g, '').slice(0, 14);
  const txnRef = `T${dateTime}${orderId.toString().slice(-4)}`;

  const params = {
    pp_Version: '1.1',
    pp_TxnType: 'MWALLET',
    pp_Language: 'EN',
    pp_MerchantID: JAZZCASH_CONFIG.merchantId,
    pp_Password: JAZZCASH_CONFIG.password,
    pp_TxnRefNo: txnRef,
    pp_Amount: Math.round(amount * 100).toString(),
    pp_TxnCurrency: 'PKR',
    pp_TxnDateTime: dateTime,
    pp_BillReference: `LuxeCart-${orderId}`,
    pp_Description: `Order #${orderId}`,
    pp_TxnExpiryDateTime: new Date(Date.now() + 3600000).toISOString().replace(/[-:T.Z]/g, '').slice(0, 14),
    pp_ReturnURL: JAZZCASH_CONFIG.returnUrl,
    pp_MobileNumber: mobileNumber,
    pp_CNIC: cnic || '',
  };

  const secureHash = generateJazzCashHash(params, JAZZCASH_CONFIG.integritySalt);

  // In production, POST this to JazzCash API endpoint
  // For now, return params for frontend redirect
  res.json({
    success: true,
    txnRef,
    params: { ...params, pp_SecureHash: secureHash },
    message: 'JazzCash mobile account payment initiated',
    instructions: 'User will receive a payment request on their JazzCash app',
  });
});
