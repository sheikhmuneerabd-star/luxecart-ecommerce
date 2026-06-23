import { useEffect, useState } from 'react';
import { formatDate } from '../../utils/helpers';
import { Spinner } from '../../components/common/index';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ code:'', type:'percentage', value:'', minOrderAmount:0, usageLimit:100, endDate:'' });

  useEffect(() => {
    api.get('/coupons').then(r => { setCoupons(r.data.coupons); setLoading(false); });
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/coupons', form);
      setCoupons(c => [res.data.coupon, ...c]);
      toast.success('Coupon ban gaya!');
      setForm({ code:'', type:'percentage', value:'', minOrderAmount:0, usageLimit:100, endDate:'' });
    } catch (err) { toast.error(err.response?.data?.message); }
  };

  return (
    <div>
      <h1 className="text-2xl font-display font-semibold text-white mb-6">Coupons</h1>
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="card">
          <h2 className="font-semibold text-white mb-5">Coupon Banayein</h2>
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Coupon Code</label>
              <input value={form.code} onChange={e => setForm(f => ({...f, code: e.target.value.toUpperCase()}))} placeholder="SAVE20" className="input-field text-sm uppercase" required />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Type</label>
              <select value={form.type} onChange={e => setForm(f => ({...f, type: e.target.value}))} className="input-field text-sm">
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed Amount (PKR)</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Value</label>
              <input type="number" value={form.value} onChange={e => setForm(f => ({...f, value: e.target.value}))} placeholder={form.type==='percentage'?'20':'500'} className="input-field text-sm" required />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Min Order (PKR)</label>
              <input type="number" value={form.minOrderAmount} onChange={e => setForm(f => ({...f, minOrderAmount: e.target.value}))} className="input-field text-sm" />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Expiry Date</label>
              <input type="date" value={form.endDate} onChange={e => setForm(f => ({...f, endDate: e.target.value}))} className="input-field text-sm" required />
            </div>
            <button type="submit" className="btn-primary w-full py-2.5 text-sm">Coupon Banayein</button>
          </form>
        </div>
        <div className="lg:col-span-2 space-y-3">
          {loading ? <Spinner /> : coupons.map(c => (
            <div key={c._id} className="card flex items-center justify-between gap-4">
              <div>
                <p className="font-mono font-bold text-primary text-lg">{c.code}</p>
                <p className="text-sm text-gray-400">{c.type==='percentage' ? `${c.value}% off` : `PKR ${c.value} off`} · Min: PKR {c.minOrderAmount}</p>
                <p className="text-xs text-gray-500 mt-1">Used: {c.usedCount}/{c.usageLimit} · Expires: {formatDate(c.endDate)}</p>
              </div>
              <span className={c.isActive ? 'badge-green' : 'badge-red'}>{c.isActive ? 'Active' : 'Inactive'}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
