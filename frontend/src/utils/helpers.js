export const formatPrice = (price) =>
  new Intl.NumberFormat('en-PK', { style: 'currency', currency: 'PKR', maximumFractionDigits: 0 }).format(price);

export const formatDate = (date) =>
  new Intl.DateTimeFormat('en-PK', { year: 'numeric', month: 'short', day: 'numeric' }).format(new Date(date));

export const truncate = (str, n = 80) => str?.length > n ? str.slice(0, n) + '...' : str;

export const getDiscount = (price, discountPrice) =>
  discountPrice > 0 ? Math.round(((price - discountPrice) / price) * 100) : 0;

export const getEffectivePrice = (product) =>
  product.discountPrice > 0 ? product.discountPrice : product.price;

export const getCartTotal = (items) =>
  items.reduce((sum, item) => sum + getEffectivePrice(item) * item.quantity, 0);

export const getCartCount = (items) =>
  items.reduce((sum, item) => sum + item.quantity, 0);

export const getStarArray = (rating) => {
  return Array.from({ length: 5 }, (_, i) => {
    if (i < Math.floor(rating)) return 'full';
    if (i < rating) return 'half';
    return 'empty';
  });
};

export const debounce = (fn, delay) => {
  let timer;
  return (...args) => { clearTimeout(timer); timer = setTimeout(() => fn(...args), delay); };
};
