import { Link } from 'react-router-dom';
import { FiFacebook, FiInstagram, FiTwitter, FiYoutube, FiMail, FiPhone, FiMapPin } from 'react-icons/fi';

export default function Footer() {
  return (
    <footer className="bg-dark-card border-t border-dark-border mt-20">
      <div className="page-container py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-gradient-gold rounded-lg flex items-center justify-center font-display font-bold text-dark-bg text-sm">L</div>
              <span className="font-display text-xl font-semibold text-white">LuxeCart</span>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed mb-5">
              Pakistan's premier luxury e-commerce destination. Curated products, world-class service, delivered to your door.
            </p>
            <div className="flex gap-3">
              {[FiFacebook, FiInstagram, FiTwitter, FiYoutube].map((Icon, i) => (
                <a key={i} href="#" className="w-9 h-9 rounded-lg bg-dark-100 border border-dark-border flex items-center justify-center text-gray-400 hover:text-primary hover:border-primary/50 transition-all">
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold text-white mb-5">Quick Links</h4>
            <ul className="space-y-3">
              {[['Home', '/'], ['Products', '/products'], ['Wishlist', '/wishlist'], ['Compare', '/compare'], ['My Orders', '/orders']].map(([label, path]) => (
                <li key={path}>
                  <Link to={path} className="text-gray-400 hover:text-primary text-sm transition-colors">{label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h4 className="font-semibold text-white mb-5">Customer Service</h4>
            <ul className="space-y-3">
              {[['Track Order', '/orders'], ['Return Policy', '/returns'], ['Shipping Info', '/shipping'], ['FAQ', '/faq'], ['Contact Us', '/contact']].map(([label, path]) => (
                <li key={label}>
                  <Link to={path} className="text-gray-400 hover:text-primary text-sm transition-colors">{label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold text-white mb-5">Contact Us</h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-3 text-sm text-gray-400">
                <FiMapPin className="text-primary mt-0.5 shrink-0" size={16} />
                <span>Office 204, Business Square, Karachi, Pakistan</span>
              </li>
              <li className="flex items-center gap-3 text-sm text-gray-400">
                <FiPhone className="text-primary shrink-0" size={16} />
                <span>+92-300-1234567</span>
              </li>
              <li className="flex items-center gap-3 text-sm text-gray-400">
                <FiMail className="text-primary shrink-0" size={16} />
                <span>support@luxecart.com</span>
              </li>
            </ul>

            {/* Newsletter */}
            <div className="mt-6">
              <p className="text-sm text-gray-400 mb-3">Subscribe for exclusive deals</p>
              <form className="flex gap-2" onSubmit={e => e.preventDefault()}>
                <input type="email" placeholder="Your email" className="input-field text-sm py-2 flex-1" />
                <button type="submit" className="btn-primary py-2 px-4 text-sm whitespace-nowrap">Go</button>
              </form>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-dark-border mt-12 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-gray-500 text-sm">© 2026 LuxeCart. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span className="text-gray-500 text-sm">Payment Partners:</span>
            {['Stripe', 'PayPal', 'JazzCash', 'Easypaisa', 'COD'].map(p => (
              <span key={p} className="badge-gold text-xs">{p}</span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
