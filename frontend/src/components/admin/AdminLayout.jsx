import { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { FiHome, FiPackage, FiShoppingBag, FiUsers, FiTag } from 'react-icons/fi';

const NAV = [
  { label: 'Dashboard', path: '/admin', icon: FiHome },
  { label: 'Products', path: '/admin/products', icon: FiPackage },
  { label: 'Orders', path: '/admin/orders', icon: FiShoppingBag },
  { label: 'Users', path: '/admin/users', icon: FiUsers },
  { label: 'Coupons', path: '/admin/coupons', icon: FiTag },
];

export default function AdminLayout() {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="flex h-screen bg-dark-bg overflow-hidden">
      <aside className={`${sidebarOpen ? 'w-56' : 'w-16'} bg-dark-card border-r border-dark-border flex flex-col transition-all duration-300 shrink-0`}>
        <div className="p-4 flex items-center gap-3 border-b border-dark-border">
          <div className="w-8 h-8 bg-gradient-gold rounded-lg flex items-center justify-center font-display font-bold text-dark-bg text-sm shrink-0">L</div>
          {sidebarOpen && <span className="font-display text-sm font-semibold text-white">Admin Panel</span>}
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {NAV.map(({ label, path, icon: Icon }) => (
            <Link key={path} to={path}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${location.pathname === path ? 'bg-primary/15 text-primary border border-primary/20' : 'text-gray-400 hover:bg-dark-100 hover:text-white'}`}>
              <Icon size={18} className="shrink-0" />
              {sidebarOpen && <span>{label}</span>}
            </Link>
          ))}
        </nav>
        <div className="p-3 border-t border-dark-border">
          <Link to="/" className="flex items-center gap-3 px-3 py-2 rounded-lg text-xs text-gray-500 hover:text-gray-300 transition-colors">
            ← {sidebarOpen && 'Store Par Jao'}
          </Link>
        </div>
      </aside>
      <main className="flex-1 overflow-y-auto p-6">
        <Outlet />
      </main>
    </div>
  );
}
