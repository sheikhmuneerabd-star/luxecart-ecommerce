import { useEffect, useState } from 'react';
import { formatPrice, formatDate } from '../../utils/helpers';
import { Spinner } from '../../components/common/index';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const STATUS_COLORS = { pending:'badge-blue',confirmed:'badge-blue',processing:'badge-gold',shipped:'badge-gold',delivered:'badge-green',cancelled:'badge-red' };
const STATUS_OPTIONS = ['pending','confirmed','processing','shipped','delivered','cancelled'];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    setLoading(true);
    api.get(`/admin/orders${filter ? `?status=${filter}` : ''}`)
      .then(r => { setOrders(r.data.orders); setLoading(false); })
      .catch(() => setLoading(false));
  }, [filter]);

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/orders/${id}/status`, { status });
      setOrders(o => o.map(x => x._id === id ? { ...x, status } : x));
      toast.success('Status update ho gaya');
    } catch { toast.error('Update fail'); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-display font-semibold text-white">Orders</h1>
        <select value={filter} onChange={e => setFilter(e.target.value)} className="input-field text-sm py-2 w-48">
          <option value="">Sab Orders</option>
          {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      {loading ? <div className="flex justify-center py-20"><Spinner size="lg" /></div> : (
        <div className="card overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-dark-border">
                <tr>{['Order','Customer','Date','Total','Payment','Status','Update'].map(h => (
                  <th key={h} className="text-left px-5 py-4 text-xs font-medium text-gray-400 uppercase">{h}</th>
                ))}</tr>
              </thead>
              <tbody className="divide-y divide-dark-border">
                {orders.map(o => (
                  <tr key={o._id} className="hover:bg-primary/5 transition-colors">
                    <td className="px-5 py-4 text-sm text-white font-medium">{o.orderNumber}</td>
                    <td className="px-5 py-4"><p className="text-sm text-white">{o.user?.name}</p><p className="text-xs text-gray-400">{o.user?.email}</p></td>
                    <td className="px-5 py-4 text-sm text-gray-400">{formatDate(o.createdAt)}</td>
                    <td className="px-5 py-4 text-sm text-primary font-medium">{formatPrice(o.totalPrice)}</td>
                    <td className="px-5 py-4"><span className={o.isPaid ? 'badge-green' : 'badge-red'}>{o.isPaid ? 'Paid' : 'Unpaid'}</span></td>
                    <td className="px-5 py-4"><span className={`badge ${STATUS_COLORS[o.status]} capitalize`}>{o.status}</span></td>
                    <td className="px-5 py-4">
                      <select defaultValue={o.status} onChange={e => updateStatus(o._id, e.target.value)}
                        className="text-xs bg-dark-100 border border-dark-border rounded-lg px-2 py-1.5 text-gray-300">
                        {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
