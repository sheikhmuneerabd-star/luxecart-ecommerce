// StarRating.jsx
export function StarRating({ rating = 0, size = 14, interactive = false, onChange }) {
  const stars = [1, 2, 3, 4, 5];
  return (
    <div className="flex gap-0.5">
      {stars.map((star) => (
        <svg key={star} width={size} height={size} viewBox="0 0 20 20"
          className={`${star <= Math.round(rating) ? 'text-primary' : 'text-gray-600'} ${interactive ? 'cursor-pointer hover:text-primary transition-colors' : ''}`}
          fill="currentColor" onClick={() => interactive && onChange?.(star)}>
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );
}

export default StarRating;

// Spinner
export function Spinner({ size = 'md' }) {
  const sizes = { sm: 'w-4 h-4', md: 'w-8 h-8', lg: 'w-12 h-12' };
  return (
    <div className={`${sizes[size]} border-2 border-dark-border border-t-primary rounded-full animate-spin`} />
  );
}

// Pagination
export function Pagination({ page, pages, onPageChange }) {
  if (pages <= 1) return null;
  const range = Array.from({ length: pages }, (_, i) => i + 1);
  return (
    <div className="flex justify-center gap-2 mt-10">
      <button onClick={() => onPageChange(page - 1)} disabled={page === 1}
        className="px-3 py-2 rounded-lg border border-dark-border text-gray-400 hover:border-primary hover:text-primary disabled:opacity-40 transition-all text-sm">
        ← Prev
      </button>
      {range.map((p) => (
        <button key={p} onClick={() => onPageChange(p)}
          className={`w-10 h-10 rounded-lg text-sm font-medium transition-all ${p === page ? 'bg-primary text-dark-bg' : 'border border-dark-border text-gray-400 hover:border-primary hover:text-primary'}`}>
          {p}
        </button>
      ))}
      <button onClick={() => onPageChange(page + 1)} disabled={page === pages}
        className="px-3 py-2 rounded-lg border border-dark-border text-gray-400 hover:border-primary hover:text-primary disabled:opacity-40 transition-all text-sm">
        Next →
      </button>
    </div>
  );
}

// Empty State
export function EmptyState({ icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="text-6xl mb-4">{icon}</div>
      <h3 className="text-xl font-semibold text-white mb-2">{title}</h3>
      <p className="text-gray-400 mb-6 max-w-sm">{description}</p>
      {action}
    </div>
  );
}

// Section Header
export function SectionHeader({ title, subtitle, action }) {
  return (
    <div className="flex items-end justify-between mb-8">
      <div>
        <h2 className="section-title">{title}</h2>
        <div className="gold-divider" />
        {subtitle && <p className="text-gray-400 text-sm">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
