import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import {
  FiShoppingCart, FiHeart, FiShare2, FiGitMerge,
  FiTruck, FiShield, FiRefreshCw, FiStar,
} from 'react-icons/fi';
import { addToCart, toggleWishlist, addToCompare } from '../redux/slices/allSlices';
import { formatPrice, getDiscount, getEffectivePrice } from '../utils/helpers';
import { StarRating, Spinner } from '../components/common/index';
import ProductCard from '../components/product/ProductCard';
import api from '../utils/api';
import toast from 'react-hot-toast';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const { items: wishlist } = useSelector((s) => s.wishlist);

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeImg, setActiveImg] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedVariants, setSelectedVariants] = useState({});
  const [activeTab, setActiveTab] = useState('description');
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '' });
  const [reviewLoading, setReviewLoading] = useState(false);

  const isWishlisted = wishlist.some((i) => i._id === product?._id);

  useEffect(() => {
    setLoading(true);
    api.get(`/products/${slug}`).then((r) => {
      setProduct(r.data.product);
      setLoading(false);
      // Fetch related & reviews
      api.get(`/products/${r.data.product._id}/related`).then((res) => setRelated(res.data.products));
      api.get(`/reviews/product/${r.data.product._id}`).then((res) => setReviews(res.data.reviews));
    }).catch(() => setLoading(false));
  }, [slug]);

  const handleAddToCart = () => {
    const variantStr = Object.entries(selectedVariants).map(([k, v]) => `${k}: ${v}`).join(', ');
    dispatch(addToCart({ product, quantity, variant: variantStr || undefined }));
    toast.success(`Added to cart!`);
  };

  const handleWishlist = () => {
    dispatch(toggleWishlist(product));
    toast(isWishlisted ? 'Removed from wishlist' : 'Added to wishlist', { icon: isWishlisted ? '💔' : '❤️' });
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) { toast.error('Please login to review'); return; }
    setReviewLoading(true);
    try {
      const res = await api.post('/reviews', { productId: product._id, ...reviewForm });
      setReviews((r) => [{ ...res.data.review, user: { name: user.name, avatar: user.avatar } }, ...r]);
      setReviewForm({ rating: 5, title: '', comment: '' });
      toast.success('Review submitted!');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to submit review'); }
    finally { setReviewLoading(false); }
  };

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    toast.success('Link copied!');
  };

  if (loading) return <div className="flex justify-center py-40"><Spinner size="lg" /></div>;
  if (!product) return (
    <div className="page-container py-20 text-center">
      <div className="text-6xl mb-4">😕</div>
      <h2 className="text-2xl font-semibold text-white mb-4">Product Not Found</h2>
      <Link to="/products" className="btn-primary">Browse Products</Link>
    </div>
  );

  const discount = getDiscount(product.price, product.discountPrice);
  const effectivePrice = getEffectivePrice(product);

  return (
    <div className="page-container py-10">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-8">
        <Link to="/" className="hover:text-primary transition-colors">Home</Link>
        <span>/</span>
        <Link to="/products" className="hover:text-primary transition-colors">Products</Link>
        <span>/</span>
        <span className="text-gray-300 truncate max-w-[200px]">{product.name}</span>
      </div>

      {/* Main Product Section */}
      <div className="grid lg:grid-cols-2 gap-12 mb-16">
        {/* Image Gallery */}
        <div className="space-y-4">
          <motion.div
            key={activeImg}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="relative aspect-square rounded-2xl overflow-hidden bg-dark-card border border-dark-border"
          >
            <img
              src={product.images?.[activeImg]?.url || 'https://placehold.co/600x600?text=No+Image'}
              alt={product.images?.[activeImg]?.alt || product.name}
              className="w-full h-full object-cover"
            />
            {discount > 0 && (
              <div className="absolute top-4 left-4 badge-red text-sm px-3 py-1">-{discount}% OFF</div>
            )}
            {product.isNew && (
              <div className="absolute top-4 right-4 badge-blue text-sm px-3 py-1">New Arrival</div>
            )}
          </motion.div>

          {/* Thumbnails */}
          {product.images?.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {product.images.map((img, i) => (
                <button key={i} onClick={() => setActiveImg(i)}
                  className={`w-20 h-20 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${activeImg === i ? 'border-primary' : 'border-dark-border hover:border-primary/50'}`}>
                  <img src={img.url} alt={img.alt} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="space-y-6">
          {product.brand && (
            <span className="badge-gold text-xs uppercase tracking-widest">{product.brand}</span>
          )}

          <h1 className="font-display text-3xl font-bold text-white leading-tight">{product.name}</h1>

          {/* Rating */}
          <div className="flex items-center gap-3">
            <StarRating rating={product.rating} size={16} />
            <span className="text-primary font-medium">{product.rating}</span>
            <span className="text-gray-500 text-sm">({product.numReviews} reviews)</span>
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-4">
            <span className="font-display text-4xl font-bold text-primary">{formatPrice(effectivePrice)}</span>
            {discount > 0 && (
              <>
                <span className="text-xl text-gray-500 line-through">{formatPrice(product.price)}</span>
                <span className="badge-red text-sm">Save {formatPrice(product.price - effectivePrice)}</span>
              </>
            )}
          </div>

          <p className="text-gray-300 leading-relaxed">{product.shortDescription || product.description?.slice(0, 200)}</p>

          {/* Variants */}
          {product.variants?.map((variant) => (
            <div key={variant.name}>
              <p className="text-sm font-medium text-gray-300 mb-3">
                {variant.name}: <span className="text-primary">{selectedVariants[variant.name] || 'Select'}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {variant.options.map((opt) => (
                  <button key={opt} onClick={() => setSelectedVariants(v => ({ ...v, [variant.name]: opt }))}
                    className={`px-4 py-2 rounded-lg border text-sm font-medium transition-all ${selectedVariants[variant.name] === opt ? 'border-primary bg-primary/10 text-primary' : 'border-dark-border text-gray-300 hover:border-primary/50'}`}>
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          ))}

          {/* Stock Status */}
          <div className="flex items-center gap-2">
            <div className={`w-2.5 h-2.5 rounded-full ${product.stock > 5 ? 'bg-green-400' : product.stock > 0 ? 'bg-yellow-400' : 'bg-red-400'}`} />
            <span className={`text-sm font-medium ${product.stock > 5 ? 'text-green-400' : product.stock > 0 ? 'text-yellow-400' : 'text-red-400'}`}>
              {product.stock > 5 ? `In Stock (${product.stock} available)` : product.stock > 0 ? `Only ${product.stock} left!` : 'Out of Stock'}
            </span>
          </div>

          {/* Quantity + Actions */}
          {product.stock > 0 && (
            <div className="flex items-center gap-4 flex-wrap">
              <div className="flex items-center border border-dark-border rounded-xl overflow-hidden">
                <button onClick={() => setQuantity(q => Math.max(1, q - 1))}
                  className="w-12 h-12 flex items-center justify-center text-gray-400 hover:text-primary hover:bg-primary/10 transition-all text-lg">−</button>
                <span className="w-14 text-center font-semibold text-white text-lg">{quantity}</span>
                <button onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}
                  className="w-12 h-12 flex items-center justify-center text-gray-400 hover:text-primary hover:bg-primary/10 transition-all text-lg">+</button>
              </div>

              <button onClick={handleAddToCart}
                className="btn-primary flex-1 py-4 flex items-center justify-center gap-2 text-base">
                <FiShoppingCart size={18} /> Add to Cart
              </button>
            </div>
          )}

          {/* Secondary Actions */}
          <div className="flex gap-3">
            <button onClick={handleWishlist}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium transition-all ${isWishlisted ? 'border-red-500/50 bg-red-500/10 text-red-400' : 'border-dark-border text-gray-300 hover:border-primary/50 hover:text-primary'}`}>
              <FiHeart size={16} fill={isWishlisted ? 'currentColor' : 'none'} />
              {isWishlisted ? 'Wishlisted' : 'Wishlist'}
            </button>
            <button onClick={() => dispatch(addToCompare(product))}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-dark-border text-gray-300 hover:border-primary/50 hover:text-primary text-sm font-medium transition-all">
              <FiGitMerge size={16} /> Compare
            </button>
            <button onClick={handleShare}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-dark-border text-gray-300 hover:border-primary/50 hover:text-primary text-sm font-medium transition-all">
              <FiShare2 size={16} /> Share
            </button>
          </div>

          {/* Trust Badges */}
          <div className="grid grid-cols-3 gap-3 pt-4 border-t border-dark-border">
            {[
              { icon: FiTruck, label: product.freeShipping ? 'Free Delivery' : 'Fast Delivery' },
              { icon: FiShield, label: 'Secure Payment' },
              { icon: FiRefreshCw, label: '30-Day Returns' },
            ].map(({ icon: Icon, label }) => (
              <div key={label} className="flex flex-col items-center gap-1.5 text-center">
                <Icon size={18} className="text-primary" />
                <span className="text-xs text-gray-400">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs: Description / Reviews */}
      <div className="mb-16">
        <div className="flex gap-1 border-b border-dark-border mb-8">
          {['description', 'reviews'].map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`px-6 py-3 text-sm font-medium capitalize transition-all border-b-2 -mb-px ${activeTab === tab ? 'border-primary text-primary' : 'border-transparent text-gray-400 hover:text-gray-200'}`}>
              {tab} {tab === 'reviews' && `(${reviews.length})`}
            </button>
          ))}
        </div>

        {activeTab === 'description' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="prose prose-invert max-w-none">
            <p className="text-gray-300 leading-relaxed text-base">{product.description}</p>
            {product.tags?.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-2">
                {product.tags.map((tag) => (
                  <Link key={tag} to={`/products?keyword=${tag}`}
                    className="badge border border-dark-border text-gray-400 hover:border-primary hover:text-primary transition-colors">
                    #{tag}
                  </Link>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {activeTab === 'reviews' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
            {/* Review Form */}
            <div className="card">
              <h3 className="font-semibold text-white mb-5">Write a Review</h3>
              <form onSubmit={handleReviewSubmit} className="space-y-4">
                <div>
                  <label className="text-sm text-gray-300 mb-2 block">Your Rating</label>
                  <StarRating rating={reviewForm.rating} size={28} interactive onChange={(r) => setReviewForm(f => ({ ...f, rating: r }))} />
                </div>
                <div>
                  <label className="text-sm text-gray-300 mb-1.5 block">Review Title</label>
                  <input value={reviewForm.title} onChange={e => setReviewForm(f => ({ ...f, title: e.target.value }))}
                    placeholder="Summarize your experience" className="input-field" />
                </div>
                <div>
                  <label className="text-sm text-gray-300 mb-1.5 block">Review</label>
                  <textarea rows={4} value={reviewForm.comment} required
                    onChange={e => setReviewForm(f => ({ ...f, comment: e.target.value }))}
                    placeholder="Share your detailed experience with this product..."
                    className="input-field resize-none" />
                </div>
                <button type="submit" disabled={reviewLoading} className="btn-primary py-2.5 px-6 flex items-center gap-2">
                  {reviewLoading ? <Spinner size="sm" /> : <><FiStar size={16} /> Submit Review</>}
                </button>
              </form>
            </div>

            {/* Reviews List */}
            <div className="space-y-4">
              {reviews.length === 0 ? (
                <div className="text-center py-10 text-gray-400">
                  <FiStar size={40} className="mx-auto mb-3 opacity-30" />
                  <p>No reviews yet. Be the first to review!</p>
                </div>
              ) : reviews.map((rev) => (
                <div key={rev._id} className="card">
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-semibold shrink-0">
                        {rev.user?.name?.[0]?.toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-white">{rev.user?.name}</p>
                        {rev.isVerifiedPurchase && <span className="badge-green text-xs">✓ Verified Purchase</span>}
                      </div>
                    </div>
                    <StarRating rating={rev.rating} size={13} />
                  </div>
                  {rev.title && <p className="font-medium text-gray-200 mb-1">{rev.title}</p>}
                  <p className="text-gray-400 text-sm leading-relaxed">{rev.comment}</p>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <div>
          <h2 className="section-title mb-2">Related Products</h2>
          <div className="gold-divider" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mt-6">
            {related.slice(0, 4).map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        </div>
      )}
    </div>
  );
}
