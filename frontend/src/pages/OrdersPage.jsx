import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { FiPackage } from 'react-icons/fi';
import { fetchMyOrders } from '../redux/slices/allSlices';
import { formatPrice, formatDate } from '../utils/helpers';
import { Spinner } from '../components/common/index';

const STATUS_COLORS = {
  pending: 'badge-blue', confirmed: 'badge-blue', processing: 'badge-gold',
  shipped: 'badge-gold', delivered: 'badge-green', cancelled: 'badge-red', refunded: 'badge-red',
};
const STATUS_ICONS = {
  pending: '⏳', confirmed: '✅', processing: '⚙️',
  shipped: '🚚', delivered: '📦', cancelled: '❌', refunded: '💰',
};

export default function OrdersPage() {
  const dispatch = useDispatch();
  const { orders, loading } = useSelector((s) => s.orders);

  useEffect(() => { dispatch(fetchMyOrders()); }, [dispatch]);

  if (loading) return <div className="flex justify-center py-32"><Spinner size="lg" /></div>;

  return (
    <div className="page-container py-10">
      <h1 className="section-title mb-2">Mere Orders</h1>
      <div className="gold-divider" />

      {!orders.length ? (
        <div className="text-center py-20">
          <FiPackage size={64} className="text-gray-600 mx-auto mb-6" />
          <h2 className="text-2xl font-display font-semibold text-white mb-3">Abhi Tak Koi Order Nahi</h2>
          <Link to="/products" className="btn-primary">Shopping Start Karein</Link>
        </div>
      ) : (
        <div className="space-y-4 mt-6">
          {orders.map((order) => (
            <motion.div key={order._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className="card hover:border-primary/40 transition-all">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                <div>
                  <p className="font-semibold text-white">Order #{order.orderNumber}</p>
                  <p className="text-sm text-gray-400">{formatDate(order.createdAt)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`${STATUS_COLORS[order.status]} badge capitalize`}>
                    {STATUS_ICONS[order.status]} {order.status}
                  </span>
                  <Link to={`/orders/${order._id}`} className="btn-outline py-1.5 px-4 text-sm">
                    Details Dekhein
                  </Link>
                </div>
              </div>

              <div className="flex gap-3 overflow-x-auto pb-2">
                {order.items?.slice(0, 4).map((item) => (
                  <img key={item._id} src={item.image || 'https://placehold.co/60x60'} alt={item.name}
                    className="w-14 h-14 object-cover rounded-lg bg-dark-100 shrink-0" />
                ))}
                {order.items?.length > 4 && (
                  <div className="w-14 h-14 rounded-lg bg-dark-100 flex items-center justify-center text-gray-400 text-sm shrink-0">
                    +{order.items.length - 4}
                  </div>
                )}
              </div>

              <div className="mt-3 pt-3 border-t border-dark-border flex justify-between items-center">
                <span className="text-sm text-gray-400">{order.items?.length} item{order.items?.length !== 1 ? 's' : ''}</span>
                <span className="font-semibold text-primary">{formatPrice(order.totalPrice)}</span>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
