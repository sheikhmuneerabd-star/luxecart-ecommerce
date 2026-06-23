import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { FiHeart } from 'react-icons/fi';
import ProductCard from '../components/product/ProductCard';

export default function WishlistPage() {
  const { items } = useSelector((s) => s.wishlist);

  if (!items.length) return (
    <div className="page-container py-20 text-center">
      <FiHeart size={64} className="text-gray-600 mx-auto mb-6" />
      <h2 className="text-2xl font-display font-semibold text-white mb-3">Wishlist Khali Hai</h2>
      <p className="text-gray-400 mb-8">Apne pasandida items save karein baad mein khareedne ke liye.</p>
      <Link to="/products" className="btn-primary">Products Dekhein</Link>
    </div>
  );

  return (
    <div className="page-container py-10">
      <h1 className="section-title mb-2">Meri Wishlist</h1>
      <div className="gold-divider" />
      <p className="text-gray-400 mb-8">{items.length} item{items.length !== 1 ? 's' : ''} saved</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {items.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>
    </div>
  );
}
