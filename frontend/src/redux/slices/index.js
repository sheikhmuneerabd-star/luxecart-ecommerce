// Re-export all slices from allSlices.js for clean imports
export {
  // Auth
  loginUser, registerUser, logoutUser, fetchProfile, clearError,
  // Cart
  addToCart, removeFromCart, updateQuantity, clearCart, applyCoupon, removeCoupon, saveShippingAddress,
  // Wishlist
  toggleWishlist, setWishlist, clearWishlist,
  // Products
  fetchProducts, fetchFeatured, setFilters, clearFilters,
  // Orders
  createOrder, fetchMyOrders, clearOrderError,
  // UI
  toggleCart, toggleSearch, toggleMobileMenu, closeAll,
  addToCompare, removeFromCompare, clearCompare,
} from './allSlices';
