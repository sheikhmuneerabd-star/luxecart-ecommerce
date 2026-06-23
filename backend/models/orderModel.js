import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  orderNumber: { type: String, unique: true },

  items: [{
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    name: String,
    image: String,
    price: Number,
    quantity: { type: Number, required: true, min: 1 },
    variant: String,
  }],

  shippingAddress: {
    name: String,
    street: String,
    city: String,
    state: String,
    country: { type: String, default: 'Pakistan' },
    zip: String,
    phone: String,
  },

  paymentMethod: {
    type: String,
    enum: ['stripe', 'paypal', 'jazzcash', 'easypaisa', 'cod'],
    required: true,
  },
  paymentResult: {
    id: String,
    status: String,
    email: String,
    paidAt: Date,
  },
  isPaid: { type: Boolean, default: false },

  coupon: { type: mongoose.Schema.Types.ObjectId, ref: 'Coupon' },
  couponDiscount: { type: Number, default: 0 },

  itemsPrice: { type: Number, required: true },
  shippingPrice: { type: Number, default: 0 },
  taxPrice: { type: Number, default: 0 },
  totalPrice: { type: Number, required: true },

  status: {
    type: String,
    enum: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'],
    default: 'pending',
  },

  tracking: [{
    status: String,
    message: String,
    location: String,
    timestamp: { type: Date, default: Date.now },
  }],

  isDelivered: { type: Boolean, default: false },
  deliveredAt: Date,

  // Return / Refund
  returnRequested: { type: Boolean, default: false },
  returnReason: String,
  returnStatus: {
    type: String,
    enum: ['none', 'requested', 'approved', 'rejected', 'completed'],
    default: 'none',
  },
  refundAmount: { type: Number, default: 0 },

  notes: String,
}, { timestamps: true });

// Auto order number
orderSchema.pre('save', async function (next) {
  if (!this.orderNumber) {
    const count = await mongoose.model('Order').countDocuments();
    this.orderNumber = `LC-${String(count + 1).padStart(6, '0')}`;
  }
  next();
});

export default mongoose.model('Order', orderSchema);
