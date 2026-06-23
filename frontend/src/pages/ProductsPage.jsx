import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FiFilter, FiX, FiSliders } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import { fetchProducts, setFilters } from '../redux/slices/allSlices';
import ProductCard from '../components/product/ProductCard';
import { Spinner, Pagination } from '../components/common/index';

const SORT_OPTIONS = [
  { label: 'Newest', value: 'newest' },
  { label: 'Price: Low to High', value: 'price-asc' },
  { label: 'Price: High to Low', value: 'price-desc' },
  { label: 'Top Rated', value: 'rating' },
  { label: 'Most Popular', value: 'popular' },
];

export default function ProductsPage() {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const { items, loading, total, pages } = useSelector((s) => s.products);
  const [filterOpen, setFilterOpen] = useState(false);
  const [localFilters, setLocalFilters] = useState({
    minPrice: '', maxPrice: '', rating: '', inStock: false, sort: 'newest',
  });

  const keyword = searchParams.get('keyword') || '';
  const category = searchParams.get('category') || '';
  const page = Number(searchParams.get('page')) || 1;

  useEffect(() => {
    dispatch(fetchProducts({
      keyword, category,
      minPrice: localFilters.minPrice,
      maxPrice: localFilters.maxPrice,
      rating: localFilters.rating,
      inStock: localFilters.inStock || undefined,
      sort: localFilters.sort,
      page,
      limit: 12,
    }));
  }, [keyword, category, page, localFilters, dispatch]);

  const updatePage = (p) => {
    searchParams.set('page', p);
    setSearchParams(searchParams);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const clearFilter = (key) => setLocalFilters(f => ({ ...f, [key]: '' }));

  return (
    <div className="page-container py-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="section-title">
            {keyword ? `Results for "${keyword}"` : category ? category.replace(/-/g, ' ') : 'All Products'}
          </h1>
          <p className="text-gray-400 text-sm mt-1">{total} products found</p>
        </div>
        <div className="flex items-center gap-3">
          {/* Sort */}
          <select value={localFilters.sort} onChange={(e) => setLocalFilters(f => ({ ...f, sort: e.target.value }))}
            className="input-field py-2 text-sm w-48">
            {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          {/* Filter Toggle */}
          <button onClick={() => setFilterOpen(!filterOpen)}
            className="btn-outline py-2 px-4 text-sm inline-flex items-center gap-2">
            <FiSliders size={16} /> Filters
          </button>
        </div>
      </div>

      {/* Active Filters */}
      {(localFilters.minPrice || localFilters.maxPrice || localFilters.rating || localFilters.inStock) && (
        <div className="flex flex-wrap gap-2 mb-6">
          {localFilters.minPrice && <span className="badge-gold flex items-center gap-1">Min: PKR {localFilters.minPrice} <button onClick={() => clearFilter('minPrice')}><FiX size={12} /></button></span>}
          {localFilters.maxPrice && <span className="badge-gold flex items-center gap-1">Max: PKR {localFilters.maxPrice} <button onClick={() => clearFilter('maxPrice')}><FiX size={12} /></button></span>}
          {localFilters.rating && <span className="badge-gold flex items-center gap-1">{localFilters.rating}★+ <button onClick={() => clearFilter('rating')}><FiX size={12} /></button></span>}
          {localFilters.inStock && <span className="badge-green flex items-center gap-1">In Stock <button onClick={() => setLocalFilters(f => ({ ...f, inStock: false }))}><FiX size={12} /></button></span>}
        </div>
      )}

      <div className="flex gap-8">
        {/* Sidebar Filters */}
        <AnimatePresence>
          {filterOpen && (
            <motion.aside initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
              className="w-64 shrink-0 space-y-6">
              <div className="card">
                <h3 className="font-semibold text-white mb-4">Price Range</h3>
                <div className="space-y-3">
                  <input type="number" placeholder="Min Price (PKR)" value={localFilters.minPrice}
                    onChange={(e) => setLocalFilters(f => ({ ...f, minPrice: e.target.value }))}
                    className="input-field text-sm" />
                  <input type="number" placeholder="Max Price (PKR)" value={localFilters.maxPrice}
                    onChange={(e) => setLocalFilters(f => ({ ...f, maxPrice: e.target.value }))}
                    className="input-field text-sm" />
                </div>
              </div>

              <div className="card">
                <h3 className="font-semibold text-white mb-4">Minimum Rating</h3>
                <div className="space-y-2">
                  {[4, 3, 2, 1].map((r) => (
                    <label key={r} className="flex items-center gap-2 cursor-pointer group">
                      <input type="radio" name="rating" checked={localFilters.rating === String(r)}
                        onChange={() => setLocalFilters(f => ({ ...f, rating: String(r) }))}
                        className="accent-primary" />
                      <span className="text-sm text-gray-300 group-hover:text-primary transition-colors">
                        {'★'.repeat(r)}{'☆'.repeat(5 - r)} & up
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="card">
                <h3 className="font-semibold text-white mb-4">Availability</h3>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={localFilters.inStock}
                    onChange={(e) => setLocalFilters(f => ({ ...f, inStock: e.target.checked }))}
                    className="accent-primary w-4 h-4" />
                  <span className="text-sm text-gray-300">In Stock Only</span>
                </label>
              </div>

              <button onClick={() => setLocalFilters({ minPrice: '', maxPrice: '', rating: '', inStock: false, sort: 'newest' })}
                className="btn-outline w-full text-sm py-2">Clear All Filters</button>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Products Grid */}
        <div className="flex-1">
          {loading ? (
            <div className="flex justify-center py-32"><Spinner size="lg" /></div>
          ) : items.length === 0 ? (
            <div className="text-center py-32">
              <div className="text-6xl mb-4">🔍</div>
              <h3 className="text-xl font-semibold text-white mb-2">No products found</h3>
              <p className="text-gray-400">Try adjusting your filters or search term</p>
            </div>
          ) : (
            <>
              <div className={`grid gap-6 ${filterOpen ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'}`}>
                {items.map((product) => <ProductCard key={product._id} product={product} />)}
              </div>
              <Pagination page={page} pages={pages} onPageChange={updatePage} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
