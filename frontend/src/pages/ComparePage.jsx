import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { FiGitMerge, FiX } from 'react-icons/fi';
import { removeFromCompare, clearCompare } from '../redux/slices/allSlices';
import { formatPrice, getEffectivePrice } from '../utils/helpers';

export default function ComparePage() {
  const dispatch = useDispatch();
  const { compareList } = useSelector((s) => s.ui);

  if (!compareList.length) return (
    <div className="page-container py-20 text-center">
      <FiGitMerge size={64} className="text-gray-600 mx-auto mb-6" />
      <h2 className="text-2xl font-display font-semibold text-white mb-3">Compare Karein</h2>
      <p className="text-gray-400 mb-8">4 tak products add karein side by side compare karne ke liye.</p>
      <Link to="/products" className="btn-primary">Products Browse Karein</Link>
    </div>
  );

  return (
    <div className="page-container py-10 overflow-x-auto">
      <div className="flex items-center justify-between mb-8">
        <h1 className="section-title">Products Compare Karein</h1>
        <button onClick={() => dispatch(clearCompare())} className="btn-outline py-2 px-4 text-sm">
          Sab Clear
        </button>
      </div>

      <table className="w-full min-w-[600px]">
        <thead>
          <tr>
            <th className="text-left py-4 pr-6 text-gray-400 font-medium w-36">Attribute</th>
            {compareList.map((p) => (
              <th key={p._id} className="p-4 text-center">
                <div className="card relative p-3">
                  <button
                    onClick={() => dispatch(removeFromCompare(p._id))}
                    className="absolute top-2 right-2 text-gray-500 hover:text-red-400 transition-colors">
                    <FiX size={14} />
                  </button>
                  <img
                    src={p.images?.[0]?.url || 'https://placehold.co/120x120'}
                    alt={p.name}
                    className="w-24 h-24 object-cover rounded-lg mx-auto mb-2 bg-dark-100"
                  />
                  <Link
                    to={`/products/${p.slug}`}
                    className="text-sm font-medium text-white hover:text-primary transition-colors line-clamp-2">
                    {p.name}
                  </Link>
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[
            ['Price', (p) => <span className="text-primary font-semibold">{formatPrice(getEffectivePrice(p))}</span>],
            ['Brand', (p) => p.brand || '—'],
            ['Rating', (p) => <span className="text-primary">{'★'.repeat(Math.round(p.rating))} {p.rating}/5</span>],
            ['Reviews', (p) => `${p.numReviews} reviews`],
            ['Stock', (p) => p.stock > 0
              ? <span className="badge-green">Available</span>
              : <span className="badge-red">Out of Stock</span>],
          ].map(([label, render]) => (
            <tr key={label} className="border-t border-dark-border">
              <td className="py-5 pr-6 text-sm text-gray-400 font-medium">{label}</td>
              {compareList.map((p) => (
                <td key={p._id} className="py-5 px-4 text-center text-sm text-gray-300">
                  {render(p)}
                </td>
              ))}
            </tr>
          ))}
          <tr className="border-t border-dark-border">
            <td className="py-5 pr-6 text-sm text-gray-400 font-medium">Action</td>
            {compareList.map((p) => (
              <td key={p._id} className="py-5 px-4 text-center">
                <Link to={`/products/${p.slug}`} className="btn-primary py-2 px-4 text-sm inline-block">
                  View Product
                </Link>
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}
