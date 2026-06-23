import { useEffect, useState } from 'react';
import { FiDollarSign, FiShoppingBag, FiAlertCircle, FiTrendingUp } from 'react-icons/fi';
import { motion } from 'framer-motion';
import { formatPrice, formatDate } from '../../utils/helpers';
import { Spinner } from '../../components/common/index';
import api from '../../utils/api';

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/analytics')
      .then(r => { setAnalytics(r.data.analytics); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-32"><Spinner size="lg" /></div>;

  const stats = [
    { label: 'Total Revenue', value: formatPrice(analytics?.totalRevenue || 0), icon: FiDollarSign, color: 'text-primary', bg: 'bg-primary/10' },
    { label: 'Total Orders', value: analytics?.totalOrders || 0, icon: FiShoppingBag, color: 'text-blue-400', bg: 'bg-blue-500/10' },
    { label: 'Pending Orders', value: analytics?.pendingOrders || 0, icon: FiAlertCircle, color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
    { label: 'Top Products', value: analytics?.topProducts?.length || 0, icon: FiTrendingUp, color: 'text-green-400', bg: 'bg-green-500/10' },
  ];

  return (
    <div>
      <h1 className="text-2xl font-display font-semibold text-white mb-6">Dashboard</h1>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map(({ label, value, icon: Icon, color, bg }) => (
          <motion.div key={label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card">
            <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center mb-3`}>
              <Icon size={20} className={color} />
            </div>
            <p className="text-2xl font-semibold text-white mb-0.5">{value}</p>
            <p className="text-xs text-gray-400">{label}</p>
          </motion.div>
        ))}
      </div>
      {analytics?.topProducts?.length > 0 && (
        <div className="card">
          <h2 className="font-semibold text-white mb-5">Top Selling Products</h2>
          <div className="space-y-4">
            {analytics.topProducts.slice(0, 5).map((item, i) => (
              <div key={i} className="flex items-center gap-4">
                <span className="text-sm text-gray-500 w-5">{i + 1}.</span>
                <img src={item.product?.images?.[0]?.url || 'https://placehold.co/40x40'} alt={item.product?.name}
                  className="w-10 h-10 rounded-lg object-cover bg-dark-100" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white truncate">{item.product?.name}</p>
                  <p className="text-xs text-gray-400">{item.totalSold} units sold</p>
                </div>
                <p className="text-sm font-medium text-primary">{formatPrice(item.revenue)}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
