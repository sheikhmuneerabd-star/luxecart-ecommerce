import { useState } from 'react';
import { useSelector } from 'react-redux';
import { FiUser, FiMail, FiPhone } from 'react-icons/fi';
import api from '../utils/api';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { user } = useSelector((s) => s.auth);
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/users/profile', form);
      toast.success('Profile update ho gaya!');
    } catch {
      toast.error('Update fail ho gaya');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page-container py-10">
      <h1 className="section-title mb-2">Mera Profile</h1>
      <div className="gold-divider" />
      <div className="max-w-xl mt-6">
        <div className="card">
          {/* Avatar */}
          <div className="flex items-center gap-5 mb-8 pb-8 border-b border-dark-border">
            <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center text-primary text-3xl font-display font-semibold">
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div>
              <h2 className="font-semibold text-white text-lg">{user?.name}</h2>
              <p className="text-gray-400 text-sm">{user?.email}</p>
              <span className="badge-gold mt-1 inline-block capitalize">{user?.role}</span>
            </div>
          </div>

          <form onSubmit={handleSave} className="space-y-5">
            <div>
              <label className="text-sm text-gray-300 mb-1.5 flex items-center gap-2">
                <FiUser size={14} /> Full Name
              </label>
              <input
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                className="input-field"
                placeholder="Apna naam"
              />
            </div>
            <div>
              <label className="text-sm text-gray-300 mb-1.5 flex items-center gap-2">
                <FiMail size={14} /> Email
              </label>
              <input value={user?.email} disabled className="input-field opacity-50 cursor-not-allowed" />
            </div>
            <div>
              <label className="text-sm text-gray-300 mb-1.5 flex items-center gap-2">
                <FiPhone size={14} /> Phone
              </label>
              <input
                value={form.phone}
                onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                placeholder="+92-300-..."
                className="input-field"
              />
            </div>
            <button type="submit" disabled={saving} className="btn-primary w-full py-3">
              {saving ? 'Save ho raha hai...' : 'Changes Save Karein'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
