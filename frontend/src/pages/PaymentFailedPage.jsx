import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiXCircle, FiRefreshCw, FiHome } from 'react-icons/fi';

export default function PaymentFailedPage() {
  const [params] = useSearchParams();
  const reason = params.get('reason') || 'Payment process mein masla aaya';
  const code = params.get('code');

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center max-w-md"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', delay: 0.1 }}
          className="w-24 h-24 rounded-full bg-red-500/20 flex items-center justify-center mx-auto mb-6"
        >
          <FiXCircle size={48} className="text-red-400" />
        </motion.div>

        <h1 className="font-display text-3xl font-bold text-white mb-3">Payment Fail Ho Gaya</h1>
        <p className="text-gray-400 mb-2">{reason.replace(/_/g, ' ')}</p>
        {code && <p className="text-xs text-gray-600 mb-8">Error Code: {code}</p>}

        <div className="card mb-6 text-left space-y-3">
          <p className="text-sm font-medium text-white">Kya check karein:</p>
          <ul className="space-y-2 text-sm text-gray-400">
            <li className="flex items-center gap-2">✓ JazzCash/Easypaisa account mein sufficient balance</li>
            <li className="flex items-center gap-2">✓ Mobile number sahi hai</li>
            <li className="flex items-center gap-2">✓ Internet connection stable hai</li>
            <li className="flex items-center gap-2">✓ Bank ne transaction block toh nahi ki</li>
          </ul>
        </div>

        <div className="flex gap-3 justify-center">
          <Link to="/checkout" className="btn-primary flex items-center gap-2 px-6 py-3">
            <FiRefreshCw size={16} /> Dobara Try Karein
          </Link>
          <Link to="/" className="btn-outline flex items-center gap-2 px-6 py-3">
            <FiHome size={16} /> Home
          </Link>
        </div>

        <p className="text-xs text-gray-500 mt-6">
          Masla ho toh: <a href="mailto:support@luxecart.com" className="text-primary hover:underline">support@luxecart.com</a>
        </p>
      </motion.div>
    </div>
  );
}
