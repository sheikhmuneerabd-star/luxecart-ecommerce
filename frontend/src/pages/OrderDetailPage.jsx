import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { FiMapPin, FiCheckCircle } from 'react-icons/fi';
import { formatPrice, formatDate } from '../utils/helpers';
import { Spinner } from '../components/common/index';
import api from '../utils/api';
import toast from 'react-hot-toast';

const STATUS_COLORS = {
  pending: 'badge-blue', confirmed: 'badge-blue', processing: 'badge-gold',
  shipped: 'badge-gold', delivered: 'badge-green', cancelled: 'badge-red', refunded: 'badge-red',
};

export default function OrderDetailPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/orders/${id}`)
      .then(r => { setOrder(r.data.order); setLoading(false); })
      .catch(() => setLoading(false));
  }, [id]);

  const handleReturnRequest = async () => {
    const reason = prompt('Wapsi ki wajah likhein:');
    if (!reason) return;
    try {
      await api.post(`/orders/${id}/return`, { reason });
      toast.success('Return request submit ho gayi!');
      setOrder(o => ({ ...o, returnRequested: true, returnStatus: 'requested' }));
    } catch (err) {
      toast.error(err.response?.data?.message);
    }
  };

  if (loading) return <div className="flex justify-center py-32"><Spinner size="lg" /></div>;
  if (!order) return <div className="page-container py-20 text-center text-gray-400">Order nahi mila</div>;

  return (
    <div className="page-container py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="section-title">Order #{order.orderNumber}</h1>
          <p className="text-gray-400 text-sm mt-1">{formatDate(order.createdAt)}</p>
        </div>
        <span className={`${STATUS_COLORS[order.status]} badge text-sm px-4 py-2 capitalize`}>
          {order.status}
        </span>
      </div>

      {/* Tracking */}
      <div className="card mb-6">
        <h3 className="font-semibold text-white mb-5">Order Tracking</h3>
        <div className="space-y-4">
          {order.tracking?.map((t, i) => (
            <div key={i} className="flex gap-4">
              <div className="flex flex-col items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs ${i === 0 ? 'bg-primary text-dark-bg' : 'bg-dark-100 text-gray-400'}`}>
                  {i === 0 ? <FiCheckCircle size={16} /> : '○'}
                </div>
                {i < order.tracking.length - 1 && <div className="w-px h-8 bg-dark-border mt-1" />}
              </div>
              <div className="pb-4">
                <p className="text-sm font-medium text-white capitalize">{t.status}</p>
                <p className="text-xs text-gray-400">{t.message}</p>
                <p className="text-xs text-gray-500 mt-1">{formatDate(t.timestamp)}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-6">
        {/* Items */}
        <div className="card">
          <h3 className="font-semibold text-white mb-4">Items</h3>
          <div className="space-y-3">
            {order.items.map((item) => (
              <div key={item._id} className="flex gap-3">
                <img src={item.image || 'https://placehold.co/60x60'} alt={item.name}
                  className="w-14 h-14 object-cover rounded-lg bg-dark-100" />
                <div className="flex-1">
                  <p className="text-sm text-white line-clamp-2">{item.name}</p>
                  <p className="text-xs text-gray-400">Qty: {item.quantity} × {formatPrice(item.price)}</p>
                </div>
                <p className="text-sm font-medium text-primary">{formatPrice(item.price * item.quantity)}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Address + Payment */}
        <div className="space-y-4">
          <div className="card">
            <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
              <FiMapPin className="text-primary" /> Shipping Address
            </h3>
            <div className="text-sm text-gray-300 space-y-1">
              <p>{order.shippingAddress?.name}</p>
              <p>{order.shippingAddress?.street}</p>
              <p>{order.shippingAddress?.city}, {order.shippingAddress?.state}</p>
              <p>{order.shippingAddress?.phone}</p>
            </div>
          </div>
          <div className="card">
            <h3 className="font-semibold text-white mb-3">Payment</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-gray-400"><span>Items</span><span>{formatPrice(order.itemsPrice)}</span></div>
              <div className="flex justify-between text-gray-400"><span>Shipping</span><span>{formatPrice(order.shippingPrice)}</span></div>
              <div className="flex justify-between text-gray-400"><span>Tax</span><span>{formatPrice(order.taxPrice)}</span></div>
              <div className="border-t border-dark-border pt-2 flex justify-between font-semibold text-white">
                <span>Total</span><span className="text-primary">{formatPrice(order.totalPrice)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {order.status === 'delivered' && !order.returnRequested && (
        <button onClick={handleReturnRequest} className="btn-outline text-sm py-2 px-5">
          Return Request Karein
        </button>
      )}
      {order.returnRequested && (
        <p className="text-sm text-yellow-400">⏳ Return Status: {order.returnStatus}</p>
      )}
    </div>
  );
}
