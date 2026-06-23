import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiCheckCircle, FiAlertCircle, FiPhone, FiClock, FiTruck } from 'react-icons/fi';
import api from '../../utils/api';
import { formatPrice } from '../../utils/helpers';
import toast from 'react-hot-toast';
import { Spinner } from '../common/index';

const PAYMENT_METHODS = [
  {
    id: 'jazzcash',
    name: 'JazzCash',
    logo: '🟡',
    color: 'from-yellow-900/30 to-yellow-800/10',
    border: 'border-yellow-600/40',
    activeBorder: 'border-yellow-500',
    desc: 'JazzCash mobile wallet ya debit card se pay karein',
    subMethods: [
      { id: 'jazzcash_wallet', label: 'JazzCash Wallet', icon: '📱' },
      { id: 'jazzcash_card', label: 'JazzCash Debit Card', icon: '💳' },
    ],
    badge: 'Most Popular',
    badgeColor: 'bg-yellow-500/20 text-yellow-400',
  },
  {
    id: 'easypaisa',
    name: 'Easypaisa',
    logo: '🟢',
    color: 'from-green-900/30 to-green-800/10',
    border: 'border-green-600/40',
    activeBorder: 'border-green-500',
    desc: 'Easypaisa mobile wallet ya OTC (dukaan se) pay karein',
    subMethods: [
      { id: 'easypaisa_wallet', label: 'Easypaisa App', icon: '📱' },
      { id: 'easypaisa_otc', label: 'Over The Counter (Dukaan)', icon: '🏪' },
    ],
    badge: 'Telenor',
    badgeColor: 'bg-green-500/20 text-green-400',
  },
  {
    id: 'cod',
    name: 'Cash on Delivery',
    logo: '💵',
    color: 'from-blue-900/30 to-blue-800/10',
    border: 'border-blue-600/40',
    activeBorder: 'border-blue-500',
    desc: 'Delivery par ghar par cash dein',
    subMethods: [],
    badge: 'Safe & Easy',
    badgeColor: 'bg-blue-500/20 text-blue-400',
  },
];

export default function PaymentSelector({ amount, orderId, onSuccess }) {
  const [selected, setSelected] = useState('cod');
  const [subMethod, setSubMethod] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState('select'); // select | confirm | processing | done

  const selectedMethod = PAYMENT_METHODS.find(m => m.id === selected);

  const handleProceed = async () => {
    setLoading(true);
    setStep('processing');

    try {
      if (selected === 'cod') {
        // COD — directly place order
        await api.post('/payment/cod/place', { orderId });
        setStep('done');
        toast.success('COD order confirmed! 🎉');
        onSuccess?.({ method: 'cod', orderId });

      } else if (selected === 'jazzcash') {
        if (!mobileNumber) { toast.error('JazzCash number enter karein'); setStep('confirm'); return; }
        const res = await api.post('/payment/jazzcash/initiate', {
          amount, orderId, customerMobile: mobileNumber,
        });

        if (res.data.success) {
          // Create auto-submit form to redirect to JazzCash gateway
          const form = document.createElement('form');
          form.method = 'POST';
          form.action = res.data.gatewayUrl;
          form.target = '_self';

          Object.entries(res.data.params).forEach(([key, value]) => {
            const input = document.createElement('input');
            input.type = 'hidden';
            input.name = key;
            input.value = value;
            form.appendChild(input);
          });

          document.body.appendChild(form);
          form.submit();
        }

      } else if (selected === 'easypaisa') {
        if (subMethod === 'easypaisa_otc') {
          // OTC payment
          if (!mobileNumber) { toast.error('Mobile number enter karein'); setStep('confirm'); return; }
          const res = await api.post('/payment/easypaisa/otc', {
            amount, orderId, customerMobile: mobileNumber,
          });
          if (res.data.success) {
            setStep('done');
            toast.success('OTC token generate ho gaya!');
            onSuccess?.({ method: 'easypaisa_otc', token: res.data.paymentToken, instructions: res.data.instructions });
          }
        } else {
          // Web checkout
          const res = await api.post('/payment/easypaisa/initiate', {
            amount, orderId, customerMobile: mobileNumber,
          });
          if (res.data.success) {
            // Redirect to Easypaisa
            const form = document.createElement('form');
            form.method = 'POST';
            form.action = res.data.gatewayUrl;
            Object.entries(res.data.params).forEach(([k, v]) => {
              const i = document.createElement('input');
              i.type = 'hidden'; i.name = k; i.value = v;
              form.appendChild(i);
            });
            document.body.appendChild(form);
            form.submit();
          }
        }
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Payment start karne mein masla aaya');
      setStep('confirm');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <h3 className="font-semibold text-white text-lg mb-5">Payment Method Chunein</h3>

      {/* Method Cards */}
      <div className="space-y-3">
        {PAYMENT_METHODS.map((method) => (
          <motion.div key={method.id} whileTap={{ scale: 0.99 }}>
            <button
              onClick={() => { setSelected(method.id); setSubMethod(''); setStep('select'); }}
              className={`w-full text-left p-4 rounded-xl border-2 bg-gradient-to-r transition-all duration-200
                ${selected === method.id ? `${method.activeBorder} ${method.color}` : `border-dark-border hover:${method.border} bg-dark-card`}`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="text-3xl">{method.logo}</div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-white text-sm">{method.name}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${method.badgeColor}`}>{method.badge}</span>
                    </div>
                    <p className="text-xs text-gray-400 mt-0.5">{method.desc}</p>
                  </div>
                </div>
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${selected === method.id ? 'border-primary bg-primary' : 'border-gray-600'}`}>
                  {selected === method.id && <div className="w-2 h-2 bg-dark-bg rounded-full" />}
                </div>
              </div>
            </button>
          </motion.div>
        ))}
      </div>

      {/* Sub-method & Details */}
      <AnimatePresence mode="wait">
        {selected && selectedMethod && (
          <motion.div
            key={selected}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="card space-y-4"
          >
            {/* Sub Methods */}
            {selectedMethod.subMethods.length > 0 && (
              <div>
                <p className="text-sm text-gray-300 mb-3">Tariqa chunein:</p>
                <div className="grid grid-cols-2 gap-2">
                  {selectedMethod.subMethods.map((sm) => (
                    <button key={sm.id} onClick={() => setSubMethod(sm.id)}
                      className={`p-3 rounded-xl border text-sm font-medium transition-all flex items-center gap-2
                        ${subMethod === sm.id ? 'border-primary bg-primary/10 text-primary' : 'border-dark-border text-gray-300 hover:border-primary/40'}`}>
                      <span>{sm.icon}</span> {sm.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Mobile Number Input */}
            {(selected === 'jazzcash' || (selected === 'easypaisa')) && (
              <div>
                <label className="text-sm text-gray-300 mb-1.5 flex items-center gap-2">
                  <FiPhone size={14} className="text-primary" />
                  {selected === 'jazzcash' ? 'JazzCash' : 'Easypaisa'} Mobile Number
                </label>
                <input
                  type="tel"
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, '').slice(0, 11))}
                  placeholder="03XXXXXXXXX"
                  className="input-field"
                  maxLength={11}
                />
                <p className="text-xs text-gray-500 mt-1">Pakistani number (e.g. 03001234567)</p>
              </div>
            )}

            {/* COD Info */}
            {selected === 'cod' && (
              <div className="space-y-3">
                <div className="flex items-start gap-3 p-3 rounded-lg bg-blue-500/10 border border-blue-500/20">
                  <FiTruck className="text-blue-400 mt-0.5 shrink-0" size={16} />
                  <div>
                    <p className="text-sm font-medium text-blue-300">Cash on Delivery</p>
                    <p className="text-xs text-gray-400 mt-1">Delivery par ghar par <strong className="text-white">PKR {formatPrice(amount)}</strong> ready rakhein. Delivery 3-5 business days mein hogi.</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-400">
                  <FiClock size={13} className="text-primary" />
                  <span>Order confirm hone ke baad delivery team contact karegi</span>
                </div>
              </div>
            )}

            {/* Amount Summary */}
            <div className="flex items-center justify-between py-3 border-t border-dark-border">
              <span className="text-gray-400 text-sm">Total Amount</span>
              <span className="text-xl font-bold text-primary">{formatPrice(amount)}</span>
            </div>

            {/* Pay Button */}
            <button
              onClick={handleProceed}
              disabled={loading || (selected !== 'cod' && !mobileNumber)}
              className="btn-primary w-full py-4 text-base flex items-center justify-center gap-2"
            >
              {loading ? (
                <><Spinner size="sm" /> Processing...</>
              ) : selected === 'cod' ? (
                <>✅ COD Order Confirm Karein</>
              ) : (
                <>{selectedMethod.logo} {selectedMethod.name} Se Pay Karein → {formatPrice(amount)}</>
              )}
            </button>

            {/* Security Note */}
            <p className="text-xs text-gray-500 text-center flex items-center justify-center gap-1">
              <FiAlertCircle size={11} /> Aapki payment 100% secure hai
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
