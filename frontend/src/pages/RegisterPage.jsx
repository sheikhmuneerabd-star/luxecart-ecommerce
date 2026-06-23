import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { FiMail, FiLock, FiUser, FiEye, FiEyeOff } from 'react-icons/fi';
import { registerUser, clearError } from '../redux/slices/allSlices';
import { Spinner } from '../components/common/index';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, loading, error } = useSelector((s) => s.auth);
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [showPass, setShowPass] = useState(false);

  useEffect(() => { if (user) navigate('/'); }, [user]);
  useEffect(() => { if (error) { toast.error(error); dispatch(clearError()); } }, [error]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) { toast.error('Passwords match nahi kar rahe'); return; }
    if (form.password.length < 6) { toast.error('Password kam az kam 6 characters ka hona chahiye'); return; }
    const result = await dispatch(registerUser({ name: form.name, email: form.email, password: form.password }));
    if (registerUser.fulfilled.match(result)) {
      toast.success('Account ban gaya!');
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-20 px-4">
      <div className="absolute inset-0 bg-gradient-luxury" />
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
        className="relative w-full max-w-md">
        <div className="card p-8">
          <div className="flex justify-center mb-8">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-gradient-gold rounded-xl flex items-center justify-center font-display font-bold text-dark-bg">L</div>
              <span className="font-display text-2xl font-semibold text-white">LuxeCart</span>
            </div>
          </div>
          <h1 className="text-2xl font-display font-semibold text-white text-center mb-2">Account Banayein</h1>
          <p className="text-gray-400 text-sm text-center mb-8">200,000+ shoppers ke saath join karein</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm text-gray-300 mb-1.5 block">Full Name</label>
              <div className="relative">
                <FiUser className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                <input type="text" required value={form.name}
                  onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))}
                  placeholder="Apna poora naam" className="input-field pl-10" />
              </div>
            </div>
            <div>
              <label className="text-sm text-gray-300 mb-1.5 block">Email</label>
              <div className="relative">
                <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                <input type="email" required value={form.email}
                  onChange={(e) => setForm(f => ({ ...f, email: e.target.value }))}
                  placeholder="your@email.com" className="input-field pl-10" />
              </div>
            </div>
            <div>
              <label className="text-sm text-gray-300 mb-1.5 block">Password</label>
              <div className="relative">
                <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                <input type={showPass ? 'text' : 'password'} required value={form.password}
                  onChange={(e) => setForm(f => ({ ...f, password: e.target.value }))}
                  placeholder="••••••••" className="input-field pl-10 pr-10" />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
                  {showPass ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                </button>
              </div>
            </div>
            <div>
              <label className="text-sm text-gray-300 mb-1.5 block">Confirm Password</label>
              <div className="relative">
                <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                <input type={showPass ? 'text' : 'password'} required value={form.confirmPassword}
                  onChange={(e) => setForm(f => ({ ...f, confirmPassword: e.target.value }))}
                  placeholder="••••••••" className="input-field pl-10" />
              </div>
            </div>
            <button type="submit" disabled={loading}
              className="btn-primary w-full py-4 flex items-center justify-center gap-2 mt-2">
              {loading ? <Spinner size="sm" /> : 'Account Banayein'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-400 mt-6">
            Pehle se account hai?{' '}
            <Link to="/login" className="text-primary hover:underline font-medium">Login Karein</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
