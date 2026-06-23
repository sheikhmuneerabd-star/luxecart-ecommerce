import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { FiX, FiTrash2, FiPlus, FiMinus, FiShoppingBag } from 'react-icons/fi';
import { toggleCart } from '../../redux/slices/allSlices';
import { removeFromCart, updateQuantity, clearCart } from '../../redux/slices/allSlices';
import { formatPrice, getCartTotal, getEffectivePrice } from '../../utils/helpers';

export default function CartDrawer() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items } = useSelector((s) => s.cart);
  const total = getCartTotal(items);

  const handleCheckout = () => {
    dispatch(toggleCart());
    navigate('/checkout');
  };

  return (
    <>
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
        onClick={() => dispatch(toggleCart())}
      />

      {/* Drawer */}
      <motion.div
        initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="fixed right-0 top-0 h-full w-full max-w-md bg-dark-card border-l border-dark-border z-50 flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-dark-border">
          <h2 className="font-display text-xl font-semibold text-white">Shopping Cart</h2>
          <div className="flex items-center gap-3">
            {items.length > 0 && (
              <button onClick={() => dispatch(clearCart())} className="text-xs text-gray-500 hover:text-red-400 transition-colors">
                Clear all
              </button>
            )}
            <button onClick={() => dispatch(toggleCart())}
              className="p-2 rounded-lg hover:bg-dark-100 text-gray-400 hover:text-white transition-colors">
              <FiX size={20} />
            </button>
          </div>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          <AnimatePresence>
            {items.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center py-20">
                <FiShoppingBag size={48} className="text-gray-600 mb-4" />
                <p className="text-gray-400 mb-2">Your cart is empty</p>
                <button onClick={() => dispatch(toggleCart())}>
                  <Link to="/products" className="btn-primary mt-4 inline-block">Shop Now</Link>
                </button>
              </div>
            ) : (
              items.map((item) => (
                <motion.div key={`${item._id}-${item.variant}`}
                  initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                  className="flex gap-4 p-3 rounded-xl border border-dark-border hover:border-primary/30 transition-colors">
                  <img src={item.images?.[0]?.url || 'https://placehold.co/80x80'} alt={item.name}
                    className="w-20 h-20 object-cover rounded-lg bg-dark-100" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-100 line-clamp-2 mb-1">{item.name}</p>
                    {item.variant && <p className="text-xs text-gray-500 mb-2">{item.variant}</p>}
                    <p className="text-sm font-semibold text-primary">{formatPrice(getEffectivePrice(item))}</p>
                    {/* Quantity Control */}
                    <div className="flex items-center gap-2 mt-2">
                      <button onClick={() => item.quantity > 1
                        ? dispatch(updateQuantity({ id: item._id, quantity: item.quantity - 1 }))
                        : dispatch(removeFromCart({ id: item._id, variant: item.variant }))}
                        className="w-7 h-7 rounded-md bg-dark-100 hover:bg-primary/20 flex items-center justify-center text-gray-400 hover:text-primary transition-colors">
                        <FiMinus size={12} />
                      </button>
                      <span className="text-sm font-medium text-white w-6 text-center">{item.quantity}</span>
                      <button onClick={() => dispatch(updateQuantity({ id: item._id, quantity: item.quantity + 1 }))}
                        className="w-7 h-7 rounded-md bg-dark-100 hover:bg-primary/20 flex items-center justify-center text-gray-400 hover:text-primary transition-colors">
                        <FiPlus size={12} />
                      </button>
                      <button onClick={() => dispatch(removeFromCart({ id: item._id, variant: item.variant }))}
                        className="ml-auto text-gray-500 hover:text-red-400 transition-colors p-1">
                        <FiTrash2 size={14} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="px-6 py-5 border-t border-dark-border space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-400">Subtotal ({items.reduce((s, i) => s + i.quantity, 0)} items)</span>
              <span className="text-xl font-semibold text-primary">{formatPrice(total)}</span>
            </div>
            <p className="text-xs text-gray-500">Shipping & taxes calculated at checkout</p>
            <button onClick={handleCheckout} className="btn-primary w-full text-center py-4 text-base">
              Proceed to Checkout →
            </button>
            <button onClick={() => dispatch(toggleCart())} className="btn-outline w-full text-center py-3 text-sm">
              Continue Shopping
            </button>
          </div>
        )}
      </motion.div>
    </>
  );
}
