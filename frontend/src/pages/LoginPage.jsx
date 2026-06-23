import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { FiMail, FiLock, FiEye, FiEyeOff } from 'react-icons/fi';
import { loginUser, clearError } from '../redux/slices/allSlices';
import { Spinner } from '../components/common/index';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, loading, error } = useSelector((s) => s.auth);
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const from = location.state?.from?.pathname || '/';

  useEffect(() => { if (user) navigate(from, { replace: true }); }, [user]);
  useEffect(() => { if (error) { toast.error(error); dispatch(clearError()); } }, [error]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await dispatch(loginUser(form));
    if (loginUser.fulfilled.match(result)) {
      toast.success(`Welcome back, ${result.payload.user.name}!`);
      navigate(from, { replace: true });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-20 px-4">
      <div className="absolute inset-0 bg-gradient-luxury" />
      <div className="absolute top-20 left-20 w-72 h-72 bg-primary/10 rounded-full blur-3xl" />
      <div className="absolute bottom-20 right-20 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl" />

      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
        className="relative w-full max-w-md">
        <div className="card p-8">
          <div className="flex justify-center mb-8">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-gradient-gold rounded-xl flex items-center justify-center font-display font-bold text-dark-bg">L</div>
              <span className="font-display text-2xl font-semibold text-white">LuxeCart</span>
            </div>
          </div>

          <h1 className="text-2xl font-display font-semibold text-white text-center mb-2">Wapas Aaiye</h1>
          <p className="text-gray-400 text-sm text-center mb-8">Apne account mein login karein</p>

          <form onSubmit={handleSubmit} className="space-y-5">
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
              <div className="flex justify-between mb-1.5">
                <label className="text-sm text-gray-300">Password</label>
                <Link to="/forgot-password" className="text-xs text-primary hover:underline">
                  Password bhool gaye?
                </Link>
              </div>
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

            <button type="submit" disabled={loading}
              className="btn-primary w-full py-4 flex items-center justify-center gap-2">
              {loading ? <Spinner size="sm" /> : 'Login Karein'}
            </button>
          </form>

          <div className="mt-6">
            <div className="relative flex items-center my-5">
              <div className="flex-1 border-t border-dark-border" />
              <span className="px-4 text-xs text-gray-500">ya in se continue karein</span>
              <div className="flex-1 border-t border-dark-border" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button className="flex items-center justify-center gap-2 py-3 rounded-lg border border-dark-border hover:border-primary/50 hover:bg-primary/5 transition-all text-sm text-gray-300">
                🌐 Google
              </button>
              <button className="flex items-center justify-center gap-2 py-3 rounded-lg border border-dark-border hover:border-primary/50 hover:bg-primary/5 transition-all text-sm text-gray-300">
                📘 Facebook
              </button>
            </div>
          </div>

          <p className="text-center text-sm text-gray-400 mt-6">
            Account nahi hai?{' '}
            <Link to="/register" className="text-primary hover:underline font-medium">Free account banayein</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
