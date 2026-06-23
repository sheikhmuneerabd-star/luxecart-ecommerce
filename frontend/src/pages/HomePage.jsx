import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useDispatch, useSelector } from 'react-redux';
import { FiArrowRight, FiShield, FiTruck, FiRefreshCw, FiHeadphones } from 'react-icons/fi';
import { fetchFeatured, fetchProducts } from '../redux/slices/allSlices';
import ProductCard from '../components/product/ProductCard';
import { SectionHeader, Spinner } from '../components/common/index';

const categories = [
  { name: 'Electronics', icon: '💻', slug: 'electronics', color: 'from-blue-900/50 to-blue-800/20' },
  { name: 'Fashion', icon: '👗', slug: 'fashion', color: 'from-pink-900/50 to-pink-800/20' },
  { name: 'Home & Living', icon: '🏠', slug: 'home-living', color: 'from-green-900/50 to-green-800/20' },
  { name: 'Sports', icon: '⚽', slug: 'sports', color: 'from-orange-900/50 to-orange-800/20' },
  { name: 'Beauty', icon: '💄', slug: 'beauty', color: 'from-purple-900/50 to-purple-800/20' },
  { name: 'Books', icon: '📚', slug: 'books', color: 'from-yellow-900/50 to-yellow-800/20' },
];

const features = [
  { icon: FiTruck, title: 'Free Shipping', desc: 'On orders over PKR 5,000' },
  { icon: FiShield, title: 'Secure Payment', desc: '100% secured transactions' },
  { icon: FiRefreshCw, title: 'Easy Returns', desc: '30-day hassle-free returns' },
  { icon: FiHeadphones, title: '24/7 Support', desc: 'Expert customer care' },
];

export default function HomePage() {
  const dispatch = useDispatch();
  const { featured, items: newArrivals, loading } = useSelector((s) => s.products);

  useEffect(() => {
    dispatch(fetchFeatured());
    dispatch(fetchProducts({ isNew: true, limit: 8 }));
  }, [dispatch]);

  return (
    <div>
      {/* ── Hero Section ── */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0 bg-gradient-luxury" />
        <div className="absolute inset-0">
          <div className="absolute top-20 left-20 w-72 h-72 bg-primary/10 rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-600/5 rounded-full blur-3xl" />
        </div>

        <div className="relative page-container py-20">
          <div className="max-w-3xl">
            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
              <span className="badge-gold text-sm mb-6 inline-block">✨ Premium Shopping Experience</span>
              <h1 className="font-display text-5xl md:text-7xl font-bold text-white leading-tight mb-6">
                Discover <span className="bg-gradient-gold bg-clip-text text-transparent">Luxury</span><br />
                At Your Fingertips
              </h1>
              <p className="text-xl text-gray-300 leading-relaxed mb-8 max-w-xl">
                Pakistan's most curated e-commerce destination. Premium products, unmatched quality, delivered with care.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link to="/products" className="btn-primary text-base px-8 py-4 inline-flex items-center gap-2">
                  Shop Now <FiArrowRight size={18} />
                </Link>
                <Link to="/products?featured=true" className="btn-outline text-base px-8 py-4">
                  Featured Products
                </Link>
              </div>

              {/* Stats */}
              <div className="flex gap-8 mt-12 pt-8 border-t border-dark-border">
                {[['50K+', 'Products'], ['200K+', 'Happy Customers'], ['500+', 'Brands'], ['4.9★', 'Rating']].map(([val, label]) => (
                  <div key={label}>
                    <div className="text-2xl font-display font-bold text-primary">{val}</div>
                    <div className="text-xs text-gray-400 mt-0.5">{label}</div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>

        {/* Scroll indicator */}
        <motion.div animate={{ y: [0, 8, 0] }} transition={{ repeat: Infinity, duration: 1.5 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
          <span className="text-xs text-gray-500">Scroll to explore</span>
          <div className="w-5 h-8 border border-gray-600 rounded-full flex justify-center pt-1.5">
            <div className="w-1 h-2 bg-primary rounded-full" />
          </div>
        </motion.div>
      </section>

      {/* ── Features Bar ── */}
      <section className="py-12 border-y border-dark-border bg-dark-card/50">
        <div className="page-container">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {features.map(({ icon: Icon, title, desc }) => (
              <motion.div key={title} whileHover={{ y: -4 }}
                className="flex items-center gap-4 p-4 rounded-xl hover:bg-primary/5 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                  <Icon size={22} />
                </div>
                <div>
                  <p className="font-semibold text-white text-sm">{title}</p>
                  <p className="text-xs text-gray-400">{desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Categories ── */}
      <section className="py-20 page-container">
        <SectionHeader title="Shop by Category" subtitle="Explore our curated collections" />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((cat, i) => (
            <motion.div key={cat.slug} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ delay: i * 0.08 }}>
              <Link to={`/products?category=${cat.slug}`}
                className={`group flex flex-col items-center gap-3 p-6 rounded-2xl border border-dark-border bg-gradient-to-br ${cat.color} hover:border-primary/50 hover:shadow-lg hover:shadow-primary/10 transition-all duration-300`}>
                <span className="text-4xl group-hover:scale-110 transition-transform duration-300">{cat.icon}</span>
                <span className="text-sm font-medium text-gray-200 group-hover:text-primary transition-colors">{cat.name}</span>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── Featured Products ── */}
      <section className="py-20 bg-dark-card/30">
        <div className="page-container">
          <SectionHeader
            title="Featured Products"
            subtitle="Handpicked products just for you"
            action={<Link to="/products?featured=true" className="btn-outline py-2 px-5 text-sm inline-flex items-center gap-2">View All <FiArrowRight size={14} /></Link>}
          />
          {loading ? (
            <div className="flex justify-center py-20"><Spinner size="lg" /></div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {(featured.length ? featured : newArrivals).slice(0, 8).map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── Promo Banner ── */}
      <section className="py-20 page-container">
        <div className="relative rounded-3xl overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-purple-900/30" />
          <div className="absolute inset-0">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 rounded-full blur-3xl" />
          </div>
          <div className="relative p-12 md:p-20 flex flex-col md:flex-row items-center justify-between gap-8">
            <div>
              <span className="badge-gold mb-4 inline-block">Limited Time Offer</span>
              <h2 className="font-display text-4xl font-bold text-white mb-3">
                Up to <span className="text-primary">50% OFF</span><br />on Premium Electronics
              </h2>
              <p className="text-gray-300 max-w-md">Don't miss out on our biggest sale of the year. Shop now before stocks run out!</p>
            </div>
            <Link to="/products?category=electronics" className="btn-primary text-lg px-10 py-5 whitespace-nowrap shrink-0">
              Shop the Sale →
            </Link>
          </div>
        </div>
      </section>

      {/* ── New Arrivals ── */}
      <section className="py-20 bg-dark-card/30">
        <div className="page-container">
          <SectionHeader
            title="New Arrivals"
            subtitle="Fresh drops — just landed"
            action={<Link to="/products?isNew=true" className="btn-outline py-2 px-5 text-sm inline-flex items-center gap-2">View All <FiArrowRight size={14} /></Link>}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {newArrivals.slice(0, 4).map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ── */}
      <section className="py-20 page-container">
        <SectionHeader title="What Our Customers Say" subtitle="Trusted by 200,000+ shoppers" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { name: 'Ahmed Raza', city: 'Karachi', review: 'Best online shopping experience in Pakistan! Fast delivery and authentic products.', rating: 5 },
            { name: 'Fatima Khan', city: 'Lahore', review: 'LuxeCart has completely changed how I shop. The UI is beautiful and checkout is smooth.', rating: 5 },
            { name: 'Usman Ali', city: 'Islamabad', review: 'Finally a premium platform that actually delivers on its promises. Will shop again!', rating: 5 },
          ].map((t, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              className="card">
              <div className="flex gap-1 mb-4">
                {Array(t.rating).fill(0).map((_, j) => <span key={j} className="text-primary">★</span>)}
              </div>
              <p className="text-gray-300 text-sm leading-relaxed mb-4">"{t.review}"</p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-semibold">
                  {t.name[0]}
                </div>
                <div>
                  <p className="text-sm font-medium text-white">{t.name}</p>
                  <p className="text-xs text-gray-500">{t.city}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
