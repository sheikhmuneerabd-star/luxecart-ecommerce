import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiShoppingCart, FiHeart, FiSearch, FiUser, FiMenu, FiX,
  FiChevronDown, FiLogOut, FiPackage, FiSettings, FiGrid,
} from 'react-icons/fi';
import { toggleCart, toggleSearch, toggleMobileMenu, closeAll } from '../../redux/slices/allSlices';
import { logoutUser } from '../../redux/slices/allSlices';
import { getCartCount } from '../../utils/helpers';
import toast from 'react-hot-toast';

const categories = [
  { name: 'Electronics', slug: 'electronics' },
  { name: 'Fashion', slug: 'fashion' },
  { name: 'Home & Living', slug: 'home-living' },
  { name: 'Sports', slug: 'sports' },
  { name: 'Beauty', slug: 'beauty' },
];

export default function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [catMenuOpen, setCatMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchRef = useRef(null);

  const { user } = useSelector((s) => s.auth);
  const { items: cartItems } = useSelector((s) => s.cart);
  const { items: wishlistItems } = useSelector((s) => s.wishlist);
  const { searchOpen, mobileMenuOpen } = useSelector((s) => s.ui);
  const cartCount = getCartCount(cartItems);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { dispatch(closeAll()); }, [location.pathname]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?keyword=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
      dispatch(closeAll());
    }
  };

  const handleLogout = async () => {
    await dispatch(logoutUser());
    toast.success('Logged out successfully');
    navigate('/');
    setUserMenuOpen(false);
  };

  return (
    <>
      <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-dark-card/95 backdrop-blur-md shadow-xl shadow-black/20 border-b border-dark-border' : 'bg-transparent'}`}>
        {/* Top Bar */}
        <div className="bg-primary/10 border-b border-primary/20 py-1.5 hidden md:block">
          <div className="page-container flex justify-between items-center text-xs text-gray-400">
            <span>🚚 Free shipping on orders over PKR 5,000</span>
            <div className="flex gap-4">
              <span>📞 +92-300-1234567</span>
              <span>✉️ support@luxecart.com</span>
            </div>
          </div>
        </div>

        {/* Main Navbar */}
        <div className="page-container">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 group">
              <div className="w-8 h-8 bg-gradient-gold rounded-lg flex items-center justify-center font-display font-bold text-dark-bg text-sm">L</div>
              <span className="font-display text-xl font-semibold text-white group-hover:text-primary transition-colors">LuxeCart</span>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden lg:flex items-center gap-6">
              <Link to="/" className="nav-link">Home</Link>

              {/* Categories Dropdown */}
              <div className="relative" onMouseEnter={() => setCatMenuOpen(true)} onMouseLeave={() => setCatMenuOpen(false)}>
                <button className="nav-link flex items-center gap-1">
                  Categories <FiChevronDown className={`transition-transform ${catMenuOpen ? 'rotate-180' : ''}`} size={14} />
                </button>
                <AnimatePresence>
                  {catMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}
                      className="absolute top-full left-0 mt-2 w-48 bg-dark-card border border-dark-border rounded-xl shadow-xl overflow-hidden"
                    >
                      {categories.map((cat) => (
                        <Link key={cat.slug} to={`/products?category=${cat.slug}`}
                          className="block px-4 py-3 text-sm text-gray-300 hover:bg-primary/10 hover:text-primary transition-colors">
                          {cat.name}
                        </Link>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <Link to="/products" className="nav-link">All Products</Link>
              <Link to="/compare" className="nav-link">Compare</Link>
            </nav>

            {/* Actions */}
            <div className="flex items-center gap-2">
              {/* Search */}
              <button onClick={() => dispatch(toggleSearch())}
                className="p-2 text-gray-400 hover:text-primary transition-colors rounded-lg hover:bg-primary/10">
                <FiSearch size={20} />
              </button>

              {/* Wishlist */}
              <Link to="/wishlist" className="p-2 text-gray-400 hover:text-primary transition-colors rounded-lg hover:bg-primary/10 relative">
                <FiHeart size={20} />
                {wishlistItems.length > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                    {wishlistItems.length}
                  </span>
                )}
              </Link>

              {/* Cart */}
              <button onClick={() => dispatch(toggleCart())}
                className="p-2 text-gray-400 hover:text-primary transition-colors rounded-lg hover:bg-primary/10 relative">
                <FiShoppingCart size={20} />
                {cartCount > 0 && (
                  <motion.span key={cartCount} initial={{ scale: 0 }} animate={{ scale: 1 }}
                    className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-primary text-dark-bg text-xs font-bold rounded-full flex items-center justify-center">
                    {cartCount > 9 ? '9+' : cartCount}
                  </motion.span>
                )}
              </button>

              {/* User Menu */}
              {user ? (
                <div className="relative">
                  <button onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-primary/10 transition-colors">
                    {user.avatar
                      ? <img src={user.avatar} alt={user.name} className="w-7 h-7 rounded-full object-cover border border-primary/50" />
                      : <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center text-primary text-sm font-medium">{user.name?.[0]?.toUpperCase()}</div>
                    }
                    <FiChevronDown size={12} className="text-gray-400 hidden sm:block" />
                  </button>
                  <AnimatePresence>
                    {userMenuOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}
                        className="absolute right-0 top-full mt-2 w-52 bg-dark-card border border-dark-border rounded-xl shadow-xl overflow-hidden"
                      >
                        <div className="px-4 py-3 border-b border-dark-border">
                          <p className="text-sm font-medium text-white">{user.name}</p>
                          <p className="text-xs text-gray-400">{user.email}</p>
                        </div>
                        <Link to="/profile" onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-3 px-4 py-3 text-sm text-gray-300 hover:bg-primary/10 hover:text-primary transition-colors">
                          <FiUser size={15} /> My Profile
                        </Link>
                        <Link to="/orders" onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-3 px-4 py-3 text-sm text-gray-300 hover:bg-primary/10 hover:text-primary transition-colors">
                          <FiPackage size={15} /> My Orders
                        </Link>
                        {user.role === 'admin' && (
                          <Link to="/admin" onClick={() => setUserMenuOpen(false)}
                            className="flex items-center gap-3 px-4 py-3 text-sm text-gray-300 hover:bg-primary/10 hover:text-primary transition-colors">
                            <FiGrid size={15} /> Admin Panel
                          </Link>
                        )}
                        <button onClick={handleLogout}
                          className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-400 hover:bg-red-500/10 transition-colors border-t border-dark-border">
                          <FiLogOut size={15} /> Logout
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <Link to="/login" className="btn-primary py-2 px-4 text-sm hidden sm:inline-flex items-center gap-2">
                  <FiUser size={15} /> Login
                </Link>
              )}

              {/* Mobile Menu Toggle */}
              <button onClick={() => dispatch(toggleMobileMenu())} className="lg:hidden p-2 text-gray-400 hover:text-primary">
                {mobileMenuOpen ? <FiX size={22} /> : <FiMenu size={22} />}
              </button>
            </div>
          </div>
        </div>

        {/* Search Bar Dropdown */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
              className="border-t border-dark-border bg-dark-card/95 backdrop-blur-md"
            >
              <div className="page-container py-4">
                <form onSubmit={handleSearch} className="flex gap-3">
                  <input ref={searchRef} autoFocus type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search products, brands, categories..."
                    className="input-field flex-1 text-base" />
                  <button type="submit" className="btn-primary px-6">Search</button>
                  <button type="button" onClick={() => dispatch(toggleSearch())} className="p-3 text-gray-400 hover:text-white">
                    <FiX size={20} />
                  </button>
                </form>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
              className="lg:hidden border-t border-dark-border bg-dark-card"
            >
              <div className="page-container py-4 flex flex-col gap-2">
                <Link to="/" className="py-3 px-4 rounded-lg text-gray-300 hover:bg-primary/10 hover:text-primary transition-colors">Home</Link>
                <Link to="/products" className="py-3 px-4 rounded-lg text-gray-300 hover:bg-primary/10 hover:text-primary transition-colors">All Products</Link>
                {categories.map(c => (
                  <Link key={c.slug} to={`/products?category=${c.slug}`}
                    className="py-2 px-6 rounded-lg text-sm text-gray-400 hover:bg-primary/10 hover:text-primary transition-colors">
                    {c.name}
                  </Link>
                ))}
                <Link to="/compare" className="py-3 px-4 rounded-lg text-gray-300 hover:bg-primary/10 hover:text-primary transition-colors">Compare</Link>
                {!user && <Link to="/login" className="btn-primary text-center mt-2">Login / Register</Link>}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Spacer */}
      <div className="h-16" />
    </>
  );
}
