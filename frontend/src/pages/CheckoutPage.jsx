import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiCheck, FiMapPin, FiCreditCard, FiPackage } from 'react-icons/fi';
import { createOrder } from '../redux/slices/allSlices';
import { clearCart, applyCoupon } from '../redux/slices/allSlices';
import { formatPrice, getCartTotal, getEffectivePrice } from '../utils/helpers';
import { Spinner } from '../components/common/index';
import api from '../utils/api';
import toast from 'react-hot-toast';

const STEPS = ['Shipping', 'Payment', 'Review'];

const PAYMENT_METHODS = [
  { id: 'stripe', label: 'Credit/Debit Card', icon: '💳', desc: 'Visa, Mastercard, Amex' },
  { id: 'paypal', label: 'PayPal', icon: '🅿️', desc: 'Pay securely with PayPal' },
  { id: 'jazzcash', label: 'JazzCash', icon: '📱', desc: 'Mobile wallet payment' },
  { id: 'easypaisa', label: 'Easypaisa', icon: '💚', desc: 'Mobile wallet payment' },
  { id: 'cod', label: 'Cash on Delivery', icon: '💵', desc: 'Pay when you receive' },
];

export default function CheckoutPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, couponDiscount, coupon } = useSelector((s) => s.cart);
  const { user } = useSelector((s) => s.auth);
  const { loading } = useSelector((s) => s.orders);

  const [step, setStep] = useState(0);
  const [shipping, setShipping] = useState({
    name: user?.name || '', phone: '', street: '', city: '', state: '', country: 'Pakistan', zip: '',
  });
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [couponCode, setCouponCode] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);

  const subtotal = getCartTotal(items);
  const shippingCost = subtotal > 5000 ? 0 : 200;
  const tax = Math.round(subtotal * 0.05);
  const total = subtotal + shippingCost + tax - (couponDiscount || 0);

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setCouponLoading(true);
    try {
      const res = await api.post('/coupons/validate', { code: couponCode, orderAmount: subtotal });
      dispatch(applyCoupon({ coupon: res.data.coupon, discount: res.data.discount }));
      toast.success(`Coupon applied! You save ${formatPrice(res.data.discount)}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid coupon');
    } finally { setCouponLoading(false); }
  };

  const handlePlaceOrder = async () => {
    const result = await dispatch(createOrder({
      items: items.map(i => ({ productId: i._id, quantity: i.quantity, variant: i.variant })),
      shippingAddress: shipping,
      paymentMethod,
      couponCode: coupon?.code,
    }));
    if (createOrder.fulfilled.match(result)) {
      dispatch(clearCart());
      toast.success('Order placed successfully! 🎉');
      navigate(`/order-success/${result.payload.order._id}`);
    } else {
      toast.error(result.payload || 'Order failed');
    }
  };

  return (
    <div className="page-container py-10">
      <h1 className="section-title mb-2">Checkout</h1>
      <div className="gold-divider" />

      {/* Stepper */}
      <div className="flex items-center gap-4 mb-10 mt-6">
        {STEPS.map((s, i) => (
          <div key={s} className="flex items-center gap-3">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-all ${i < step ? 'bg-green-500 text-white' : i === step ? 'bg-primary text-dark-bg' : 'bg-dark-100 text-gray-500'}`}>
              {i < step ? <FiCheck size={16} /> : i + 1}
            </div>
            <span className={`text-sm font-medium ${i === step ? 'text-white' : 'text-gray-500'}`}>{s}</span>
            {i < STEPS.length - 1 && <div className="h-px w-8 bg-dark-border" />}
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main Form */}
        <div className="lg:col-span-2">
          <AnimatePresence mode="wait">
            {/* Step 0: Shipping */}
            {step === 0 && (
              <motion.div key="shipping" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
                className="card space-y-5">
                <h2 className="font-semibold text-white text-lg flex items-center gap-2"><FiMapPin className="text-primary" /> Shipping Address</h2>
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2 sm:col-span-1">
                    <label className="text-sm text-gray-300 mb-1.5 block">Full Name</label>
                    <input value={shipping.name} onChange={e => setShipping(s => ({ ...s, name: e.target.value }))} className="input-field" placeholder="Full name" required />
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <label className="text-sm text-gray-300 mb-1.5 block">Phone</label>
                    <input value={shipping.phone} onChange={e => setShipping(s => ({ ...s, phone: e.target.value }))} className="input-field" placeholder="+92-300-..." required />
                  </div>
                  <div className="col-span-2">
                    <label className="text-sm text-gray-300 mb-1.5 block">Street Address</label>
                    <input value={shipping.street} onChange={e => setShipping(s => ({ ...s, street: e.target.value }))} className="input-field" placeholder="House/Flat no, Street" required />
                  </div>
                  <div>
                    <label className="text-sm text-gray-300 mb-1.5 block">City</label>
                    <input value={shipping.city} onChange={e => setShipping(s => ({ ...s, city: e.target.value }))} className="input-field" placeholder="Karachi" required />
                  </div>
                  <div>
                    <label className="text-sm text-gray-300 mb-1.5 block">Province</label>
                    <select value={shipping.state} onChange={e => setShipping(s => ({ ...s, state: e.target.value }))} className="input-field">
                      {['Sindh', 'Punjab', 'KPK', 'Balochistan', 'AJK', 'Gilgit-Baltistan', 'Islamabad'].map(p => <option key={p}>{p}</option>)}
                    </select>
                  </div>
                </div>
                <button onClick={() => { if (!shipping.name || !shipping.street || !shipping.city) { toast.error('Please fill all required fields'); return; } setStep(1); }}
                  className="btn-primary w-full py-4 mt-4">Continue to Payment →</button>
              </motion.div>
            )}

            {/* Step 1: Payment */}
            {step === 1 && (
              <motion.div key="payment" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
                className="card space-y-4">
                <h2 className="font-semibold text-white text-lg flex items-center gap-2"><FiCreditCard className="text-primary" /> Payment Method</h2>
                {PAYMENT_METHODS.map((m) => (
                  <label key={m.id} className={`flex items-center gap-4 p-4 rounded-xl border cursor-pointer transition-all ${paymentMethod === m.id ? 'border-primary bg-primary/10' : 'border-dark-border hover:border-primary/40'}`}>
                    <input type="radio" name="payment" value={m.id} checked={paymentMethod === m.id} onChange={() => setPaymentMethod(m.id)} className="accent-primary" />
                    <span className="text-2xl">{m.icon}</span>
                    <div>
                      <p className="text-sm font-medium text-white">{m.label}</p>
                      <p className="text-xs text-gray-400">{m.desc}</p>
                    </div>
                  </label>
                ))}
                <div className="flex gap-3 mt-4">
                  <button onClick={() => setStep(0)} className="btn-outline flex-1 py-3">← Back</button>
                  <button onClick={() => setStep(2)} className="btn-primary flex-1 py-3">Review Order →</button>
                </div>
              </motion.div>
            )}

            {/* Step 2: Review */}
            {step === 2 && (
              <motion.div key="review" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
                className="card space-y-6">
                <h2 className="font-semibold text-white text-lg flex items-center gap-2"><FiPackage className="text-primary" /> Review Order</h2>
                <div className="space-y-3">
                  {items.map(item => (
                    <div key={item._id} className="flex gap-4 p-3 rounded-xl bg-dark-100">
                      <img src={item.images?.[0]?.url || 'https://placehold.co/60x60'} alt={item.name} className="w-14 h-14 object-cover rounded-lg" />
                      <div className="flex-1">
                        <p className="text-sm text-white line-clamp-1">{item.name}</p>
                        <p className="text-xs text-gray-400 mt-0.5">Qty: {item.quantity}</p>
                      </div>
                      <p className="text-sm font-medium text-primary">{formatPrice(getEffectivePrice(item) * item.quantity)}</p>
                    </div>
                  ))}
                </div>
                <div className="p-4 rounded-xl bg-dark-100 space-y-2 text-sm">
                  <p className="text-gray-400"><span className="font-medium text-white">Deliver to:</span> {shipping.name}, {shipping.street}, {shipping.city}</p>
                  <p className="text-gray-400"><span className="font-medium text-white">Payment:</span> {PAYMENT_METHODS.find(m => m.id === paymentMethod)?.label}</p>
                </div>
                <div className="flex gap-3">
                  <button onClick={() => setStep(1)} className="btn-outline flex-1 py-3">← Back</button>
                  <button onClick={handlePlaceOrder} disabled={loading} className="btn-primary flex-1 py-3 flex items-center justify-center gap-2">
                    {loading ? <Spinner size="sm" /> : 'Place Order 🎉'}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Order Summary */}
        <div className="card h-fit space-y-4">
          <h3 className="font-semibold text-white">Order Summary</h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between text-gray-400"><span>Subtotal ({items.length} items)</span><span>{formatPrice(subtotal)}</span></div>
            <div className="flex justify-between text-gray-400"><span>Shipping</span><span className={shippingCost === 0 ? 'text-green-400' : ''}>{shippingCost === 0 ? 'FREE' : formatPrice(shippingCost)}</span></div>
            <div className="flex justify-between text-gray-400"><span>Tax (5%)</span><span>{formatPrice(tax)}</span></div>
            {couponDiscount > 0 && <div className="flex justify-between text-green-400"><span>Discount</span><span>-{formatPrice(couponDiscount)}</span></div>}
            <div className="border-t border-dark-border pt-3 flex justify-between font-semibold text-white">
              <span>Total</span><span className="text-primary">{formatPrice(total)}</span>
            </div>
          </div>
          {/* Coupon */}
          <div>
            <p className="text-xs text-gray-400 mb-2">Have a coupon?</p>
            <div className="flex gap-2">
              <input value={couponCode} onChange={e => setCouponCode(e.target.value)} placeholder="Enter code" className="input-field text-sm flex-1 py-2" />
              <button onClick={handleApplyCoupon} disabled={couponLoading} className="btn-primary py-2 px-4 text-sm">
                {couponLoading ? '...' : 'Apply'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
