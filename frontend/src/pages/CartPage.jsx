import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FiTrash2, FiPlus, FiMinus, FiShoppingBag } from 'react-icons/fi';
import { removeFromCart, updateQuantity, clearCart } from '../redux/slices/allSlices';
import { formatPrice, getCartTotal, getEffectivePrice } from '../utils/helpers';

export default function CartPage() {
  const dispatch = useDispatch();
  const { items, couponDiscount } = useSelector((s) => s.cart);
  const total = getCartTotal(items);
  const shipping = total > 5000 ? 0 : 200;
  const tax = Math.round(total * 0.05);
  const grandTotal = total + shipping + tax - (couponDiscount || 0);

  if (!items.length) return (
    <div className="page-container py-20 text-center">
      <FiShoppingBag size={64} className="text-gray-600 mx-auto mb-6" />
      <h2 className="text-2xl font-display font-semibold text-white mb-3">Cart Khali Hai</h2>
      <p className="text-gray-400 mb-8">Abhi tak kuch add nahi kiya.</p>
      <Link to="/products" className="btn-primary">Shopping Start Karein</Link>
    </div>
  );

  return (
    <div className="page-container py-10">
      <h1 className="section-title mb-2">Shopping Cart</h1>
      <div className="gold-divider" />
      <div className="grid lg:grid-cols-3 gap-8 mt-6">
        {/* Items */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <div key={`${item._id}-${item.variant}`} className="card flex gap-5">
              <img
                src={item.images?.[0]?.url || 'https://placehold.co/120x120'}
                alt={item.name}
                className="w-28 h-28 object-cover rounded-xl bg-dark-100 shrink-0"
              />
              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-white mb-1 line-clamp-2">{item.name}</h3>
                {item.variant && <p className="text-sm text-gray-500 mb-2">{item.variant}</p>}
                <p className="text-primary font-semibold">{formatPrice(getEffectivePrice(item))}</p>
                <div className="flex items-center gap-4 mt-3">
                  <div className="flex items-center gap-2 border border-dark-border rounded-lg p-1">
                    <button
                      onClick={() => item.quantity > 1
                        ? dispatch(updateQuantity({ id: item._id, quantity: item.quantity - 1 }))
                        : dispatch(removeFromCart({ id: item._id, variant: item.variant }))}
                      className="w-7 h-7 flex items-center justify-center text-gray-400 hover:text-primary transition-colors">
                      <FiMinus size={14} />
                    </button>
                    <span className="w-8 text-center text-sm font-medium text-white">{item.quantity}</span>
                    <button
                      onClick={() => dispatch(updateQuantity({ id: item._id, quantity: item.quantity + 1 }))}
                      className="w-7 h-7 flex items-center justify-center text-gray-400 hover:text-primary transition-colors">
                      <FiPlus size={14} />
                    </button>
                  </div>
                  <span className="text-sm font-semibold text-gray-300">
                    {formatPrice(getEffectivePrice(item) * item.quantity)}
                  </span>
                  <button
                    onClick={() => dispatch(removeFromCart({ id: item._id, variant: item.variant }))}
                    className="ml-auto text-gray-500 hover:text-red-400 transition-colors">
                    <FiTrash2 size={18} />
                  </button>
                </div>
              </div>
            </div>
          ))}
          <button onClick={() => dispatch(clearCart())} className="text-sm text-gray-500 hover:text-red-400 transition-colors">
            Sab Clear Karein
          </button>
        </div>

        {/* Summary */}
        <div className="card h-fit space-y-4">
          <h3 className="font-semibold text-white text-lg">Order Summary</h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between text-gray-400">
              <span>Subtotal</span><span>{formatPrice(total)}</span>
            </div>
            <div className="flex justify-between text-gray-400">
              <span>Shipping</span>
              <span className={shipping === 0 ? 'text-green-400' : ''}>
                {shipping === 0 ? 'FREE' : formatPrice(shipping)}
              </span>
            </div>
            <div className="flex justify-between text-gray-400">
              <span>Tax (5%)</span><span>{formatPrice(tax)}</span>
            </div>
            {couponDiscount > 0 && (
              <div className="flex justify-between text-green-400">
                <span>Coupon Discount</span><span>-{formatPrice(couponDiscount)}</span>
              </div>
            )}
            <div className="border-t border-dark-border pt-3 flex justify-between font-semibold text-white text-base">
              <span>Total</span><span className="text-primary">{formatPrice(grandTotal)}</span>
            </div>
          </div>
          <Link to="/checkout" className="btn-primary w-full text-center block py-4">
            Checkout Karein
          </Link>
          <Link to="/products" className="btn-outline w-full text-center block py-3 text-sm">
            Shopping Jari Rakhein
          </Link>
        </div>
      </div>
    </div>
  );
}
