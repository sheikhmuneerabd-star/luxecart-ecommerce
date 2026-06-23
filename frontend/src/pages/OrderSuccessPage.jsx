import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiCheckCircle } from 'react-icons/fi';

export default function OrderSuccessPage() {
  const { id } = useParams();
  return (
    <div className="page-container py-20 text-center">
      <motion.div
        initial={{ scale: 0 }} animate={{ scale: 1 }}
        transition={{ type: 'spring', duration: 0.6 }}
        className="w-24 h-24 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-6"
      >
        <FiCheckCircle size={48} className="text-green-400" />
      </motion.div>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <h1 className="font-display text-4xl font-bold text-white mb-3">Order Ho Gaya! 🎉</h1>
        <p className="text-gray-400 mb-2">LuxeCart par shopping ka shukriya.</p>
        <p className="text-gray-400 mb-8">Confirmation email bhej di gayi hai.</p>
        <div className="flex justify-center gap-4 flex-wrap">
          <Link to={`/orders/${id}`} className="btn-primary px-8 py-3">Order Track Karein</Link>
          <Link to="/products" className="btn-outline px-8 py-3">Shopping Jari Rakhein</Link>
        </div>
      </motion.div>
    </div>
  );
}
