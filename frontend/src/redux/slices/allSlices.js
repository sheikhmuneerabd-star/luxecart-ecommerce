import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/api';

// ─── AUTH SLICE ──────────────────────────────────────────────────────────────
export const loginUser = createAsyncThunk('auth/login', async (data, { rejectWithValue }) => {
  try { const res = await api.post('/users/login', data); return res.data; }
  catch (err) { return rejectWithValue(err.response?.data?.message || 'Login failed'); }
});
export const registerUser = createAsyncThunk('auth/register', async (data, { rejectWithValue }) => {
  try { const res = await api.post('/users/register', data); return res.data; }
  catch (err) { return rejectWithValue(err.response?.data?.message || 'Registration failed'); }
});
export const logoutUser = createAsyncThunk('auth/logout', async () => { await api.post('/users/logout'); });
export const fetchProfile = createAsyncThunk('auth/profile', async (_, { rejectWithValue }) => {
  try { const res = await api.get('/users/profile'); return res.data; }
  catch (err) { return rejectWithValue(err.response?.data?.message); }
});

const authSlice = createSlice({
  name: 'auth',
  initialState: { user: null, token: null, loading: false, error: null },
  reducers: { clearError: (state) => { state.error = null; } },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (s) => { s.loading = true; s.error = null; })
      .addCase(loginUser.fulfilled, (s, a) => { s.loading = false; s.user = a.payload.user; s.token = a.payload.token; })
      .addCase(loginUser.rejected, (s, a) => { s.loading = false; s.error = a.payload; })
      .addCase(registerUser.pending, (s) => { s.loading = true; s.error = null; })
      .addCase(registerUser.fulfilled, (s, a) => { s.loading = false; s.user = a.payload.user; s.token = a.payload.token; })
      .addCase(registerUser.rejected, (s, a) => { s.loading = false; s.error = a.payload; })
      .addCase(logoutUser.fulfilled, (s) => { s.user = null; s.token = null; })
      .addCase(fetchProfile.fulfilled, (s, a) => { s.user = a.payload.user; });
  },
});
export const { clearError } = authSlice.actions;
export const authReducer = authSlice.reducer;

// ─── CART SLICE ──────────────────────────────────────────────────────────────
const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: [], coupon: null, couponDiscount: 0, shippingAddress: null },
  reducers: {
    addToCart: (state, action) => {
      const { product, quantity = 1, variant } = action.payload;
      const exists = state.items.find(i => i._id === product._id && i.variant === variant);
      if (exists) exists.quantity += quantity;
      else state.items.push({ ...product, quantity, variant });
    },
    removeFromCart: (state, action) => { state.items = state.items.filter(i => !(i._id === action.payload.id && i.variant === action.payload.variant)); },
    updateQuantity: (state, action) => { const item = state.items.find(i => i._id === action.payload.id); if (item) item.quantity = action.payload.quantity; },
    clearCart: (state) => { state.items = []; state.coupon = null; state.couponDiscount = 0; },
    applyCoupon: (state, action) => { state.coupon = action.payload.coupon; state.couponDiscount = action.payload.discount; },
    removeCoupon: (state) => { state.coupon = null; state.couponDiscount = 0; },
    saveShippingAddress: (state, action) => { state.shippingAddress = action.payload; },
  },
});
export const { addToCart, removeFromCart, updateQuantity, clearCart, applyCoupon, removeCoupon, saveShippingAddress } = cartSlice.actions;
export const cartReducer = cartSlice.reducer;

// ─── WISHLIST SLICE ──────────────────────────────────────────────────────────
const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState: { items: [] },
  reducers: {
    toggleWishlist: (state, action) => {
      const exists = state.items.find(i => i._id === action.payload._id);
      if (exists) state.items = state.items.filter(i => i._id !== action.payload._id);
      else state.items.push(action.payload);
    },
    setWishlist: (state, action) => { state.items = action.payload; },
    clearWishlist: (state) => { state.items = []; },
  },
});
export const { toggleWishlist, setWishlist, clearWishlist } = wishlistSlice.actions;
export const wishlistReducer = wishlistSlice.reducer;

// ─── PRODUCT SLICE ───────────────────────────────────────────────────────────
export const fetchProducts = createAsyncThunk('products/fetch', async (params) => {
  const res = await api.get('/products', { params }); return res.data;
});
export const fetchFeatured = createAsyncThunk('products/featured', async () => {
  const res = await api.get('/products/featured'); return res.data;
});
const productSlice = createSlice({
  name: 'products',
  initialState: { items: [], featured: [], total: 0, pages: 0, page: 1, loading: false, error: null },
  reducers: {
    setFilters: (state, action) => { state.filters = { ...state.filters, ...action.payload }; },
    clearFilters: (state) => { state.filters = {}; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (s) => { s.loading = true; })
      .addCase(fetchProducts.fulfilled, (s, a) => { s.loading = false; s.items = a.payload.products; s.total = a.payload.total; s.pages = a.payload.pages; s.page = a.payload.page; })
      .addCase(fetchProducts.rejected, (s, a) => { s.loading = false; s.error = a.error.message; })
      .addCase(fetchFeatured.fulfilled, (s, a) => { s.featured = a.payload.products; });
  },
});
export const { setFilters, clearFilters } = productSlice.actions;
export const productReducer = productSlice.reducer;

// ─── ORDER SLICE ─────────────────────────────────────────────────────────────
export const createOrder = createAsyncThunk('orders/create', async (data, { rejectWithValue }) => {
  try { const res = await api.post('/orders', data); return res.data; }
  catch (err) { return rejectWithValue(err.response?.data?.message); }
});
export const fetchMyOrders = createAsyncThunk('orders/mine', async () => {
  const res = await api.get('/orders/mine'); return res.data;
});
const orderSlice = createSlice({
  name: 'orders',
  initialState: { orders: [], currentOrder: null, loading: false, error: null },
  reducers: { clearOrderError: (state) => { state.error = null; } },
  extraReducers: (builder) => {
    builder
      .addCase(createOrder.pending, (s) => { s.loading = true; })
      .addCase(createOrder.fulfilled, (s, a) => { s.loading = false; s.currentOrder = a.payload.order; })
      .addCase(createOrder.rejected, (s, a) => { s.loading = false; s.error = a.payload; })
      .addCase(fetchMyOrders.fulfilled, (s, a) => { s.orders = a.payload.orders; });
  },
});
export const { clearOrderError } = orderSlice.actions;
export const orderReducer = orderSlice.reducer;

// ─── UI SLICE ────────────────────────────────────────────────────────────────
const uiSlice = createSlice({
  name: 'ui',
  initialState: { cartOpen: false, searchOpen: false, mobileMenuOpen: false, compareList: [] },
  reducers: {
    toggleCart: (state) => { state.cartOpen = !state.cartOpen; },
    toggleSearch: (state) => { state.searchOpen = !state.searchOpen; },
    toggleMobileMenu: (state) => { state.mobileMenuOpen = !state.mobileMenuOpen; },
    closeAll: (state) => { state.cartOpen = false; state.searchOpen = false; state.mobileMenuOpen = false; },
    addToCompare: (state, action) => { if (state.compareList.length < 4 && !state.compareList.find(p => p._id === action.payload._id)) state.compareList.push(action.payload); },
    removeFromCompare: (state, action) => { state.compareList = state.compareList.filter(p => p._id !== action.payload); },
    clearCompare: (state) => { state.compareList = []; },
  },
});
export const { toggleCart, toggleSearch, toggleMobileMenu, closeAll, addToCompare, removeFromCompare, clearCompare } = uiSlice.actions;
export const uiReducer = uiSlice.reducer;
