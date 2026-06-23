import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiHeart, FiShoppingCart, FiEye, FiGitMerge } from 'react-icons/fi';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart } from '../../redux/slices/allSlices';
import { toggleWishlist } from '../../redux/slices/allSlices';
import { addToCompare } from '../../redux/slices/allSlices';
import { formatPrice, getDiscount, getEffectivePrice } from '../../utils/helpers';
import StarRating from '../common/StarRating';
import toast from 'react-hot-toast';

export default function ProductCard({ product }) {
  const dispatch = useDispatch();
  const { items: wishlist } = useSelector((s) => s.wishlist);
  const isWishlisted = wishlist.some((i) => i._id === product._id);
  const discount = getDiscount(product.price, product.discountPrice);

  const handleAddToCart = (e) => {
    e.preventDefault();
    dispatch(addToCart({ product, quantity: 1 }));
    toast.success(`${product.name} added to cart!`);
  };

  const handleWishlist = (e) => {
    e.preventDefault();
    dispatch(toggleWishlist(product));
    toast(isWishlisted ? 'Removed from wishlist' : 'Added to wishlist ♥', {
      icon: isWishlisted ? '💔' : '❤️',
    });
  };

  const handleCompare = (e) => {
    e.preventDefault();
    dispatch(addToCompare(product));
    toast.success('Added to compare');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="product-card"
    >
      <Link to={`/products/${product.slug}`}>
        {/* Image */}
        <div className="relative overflow-hidden bg-dark-100 aspect-square">
          <img
            src={product.images?.[0]?.url || ''}
            alt={product.images?.[0]?.alt || product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='400'%3E%3Crect width='400' height='400' fill='%23111118'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%23C9A96E' font-size='16' font-family='Arial'%3ENo Image%3C/text%3E%3C/svg%3E`;
            }}
          />

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5">
            {discount > 0 && <span className="badge-red text-xs">-{discount}%</span>}
            {product.isNew && <span className="badge-blue text-xs">New</span>}
            {product.isFeatured && <span className="badge-gold text-xs">Featured</span>}
            {product.stock === 0 && <span className="badge bg-gray-700 text-gray-300 text-xs">Out of Stock</span>}
          </div>

          {/* Action Buttons */}
          <div className="absolute top-3 right-3 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            <button onClick={handleWishlist}
              className={`w-9 h-9 rounded-full flex items-center justify-center shadow-lg transition-colors ${isWishlisted ? 'bg-red-500 text-white' : 'bg-dark-card text-gray-300 hover:text-red-400'}`}>
              <FiHeart size={16} fill={isWishlisted ? 'currentColor' : 'none'} />
            </button>
            <button onClick={handleCompare}
              className="w-9 h-9 rounded-full bg-dark-card text-gray-300 hover:text-primary flex items-center justify-center shadow-lg transition-colors">
              <FiGitMerge size={16} />
            </button>
            <button
              onClick={(e) => {
                e.preventDefault();
                window.location.href = `/products/${product.slug}`;
              }}
              className="w-9 h-9 rounded-full bg-dark-card text-gray-300 hover:text-primary flex items-center justify-center shadow-lg transition-colors">
              <FiEye size={16} />
            </button>
          </div>

          {/* Quick Add to Cart */}
          {product.stock > 0 && (
            <button onClick={handleAddToCart}
              className="absolute bottom-0 left-0 right-0 bg-primary text-dark-bg text-sm font-semibold py-3
                         translate-y-full group-hover:translate-y-0 transition-transform duration-300
                         flex items-center justify-center gap-2">
              <FiShoppingCart size={16} /> Add to Cart
            </button>
          )}
        </div>

        {/* Info */}
        <div className="p-4">
          {product.brand && (
            <p className="text-xs text-primary font-medium mb-1 uppercase tracking-wide">{product.brand}</p>
          )}
          <h3 className="text-sm font-medium text-gray-100 line-clamp-2 leading-snug mb-2 group-hover:text-primary transition-colors">
            {product.name}
          </h3>

          {/* Rating */}
          <div className="flex items-center gap-1.5 mb-3">
            <StarRating rating={product.rating} size={12} />
            <span className="text-xs text-gray-500">({product.numReviews})</span>
          </div>

          {/* Price */}
          <div className="flex items-center gap-2">
            <span className="text-base font-semibold text-primary">
              {formatPrice(getEffectivePrice(product))}
            </span>
            {discount > 0 && (
              <span className="text-sm text-gray-500 line-through">{formatPrice(product.price)}</span>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
