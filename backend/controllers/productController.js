import asyncHandler from 'express-async-handler';
import Product from '../models/productModel.js';

// @desc  Get all products
// @route GET /api/products
export const getProducts = asyncHandler(async (req, res) => {
  const {
    keyword, category, brand, minPrice, maxPrice,
    rating, sort, page = 1, limit = 12,
    inStock, featured, isNew,
  } = req.query;

  const query = { isPublished: true };

  if (keyword) query.$text = { $search: keyword };
  if (category) {
    // Check karo ke valid ObjectId hai ya slug
    if (category.match(/^[0-9a-fA-F]{24}$/)) {
      query.category = category;
    } else {
      // Slug se category dhundo
      const { Category } = await import('../models/otherModels.js');
      const cat = await Category.findOne({ slug: category });
      if (cat) query.category = cat._id;
    }
  }
  if (brand) query.brand = { $regex: brand, $options: 'i' };
  if (minPrice || maxPrice) {
    query.price = {};
    if (minPrice) query.price.$gte = Number(minPrice);
    if (maxPrice) query.price.$lte = Number(maxPrice);
  }
  if (rating) query.rating = { $gte: Number(rating) };
  if (inStock === 'true') query.stock = { $gt: 0 };
  if (featured === 'true') query.isFeatured = true;
  if (isNew === 'true') query.isNewArrival = true;

  const sortOptions = {
    'price-asc': { price: 1 },
    'price-desc': { price: -1 },
    'rating': { rating: -1 },
    'newest': { createdAt: -1 },
    'popular': { salesCount: -1 },
  };
  const sortBy = sortOptions[sort] || { createdAt: -1 };

  const skip = (Number(page) - 1) * Number(limit);
  const total = await Product.countDocuments(query);

  const products = await Product.find(query)
    .populate('category', 'name slug')
    .populate('vendor', 'name avatar')
    .skip(skip)
    .limit(Number(limit))
    .sort(sortBy);

  res.json({ success: true, products, total, pages: Math.ceil(total / Number(limit)), page: Number(page) });
});

// @desc  Get single product by slug
// @route GET /api/products/:slug
export const getProductBySlug = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug, isPublished: true })
    .populate('category', 'name slug')
    .populate('vendor', 'name avatar');

  if (!product) { res.status(404); throw new Error('Product not found'); }

  product.views += 1;
  await product.save();

  if (req.user) await req.user.addToRecentlyViewed(product._id);

  res.json({ success: true, product });
});

// @desc  Get related products
// @route GET /api/products/:id/related
export const getRelatedProducts = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) { res.status(404); throw new Error('Product not found'); }

  const related = await Product.find({
    _id: { $ne: product._id },
    isPublished: true,
    $or: [
      { category: product.category },
      { tags: { $in: product.tags } },
      { brand: product.brand },
    ],
  }).limit(8).select('name slug images price discountPrice rating numReviews');

  res.json({ success: true, products: related });
});

// @desc  AI recommendations
// @route GET /api/products/recommendations
export const getRecommendations = asyncHandler(async (req, res) => {
  let products;
  if (req.user) {
    const user = await req.user.populate('recentlyViewed');
    const viewedCategories = user.recentlyViewed.map(p => p.category);
    if (viewedCategories.length > 0) {
      products = await Product.find({
        isPublished: true,
        category: { $in: viewedCategories },
        _id: { $nin: user.recentlyViewed.map(p => p._id) },
      }).limit(12).select('name slug images price discountPrice rating numReviews');
    }
  }

  if (!products || products.length < 4) {
    products = await Product.find({ isPublished: true })
      .sort({ rating: -1, salesCount: -1 })
      .limit(12)
      .select('name slug images price discountPrice rating numReviews');
  }

  res.json({ success: true, products });
});

// @desc  Create product
// @route POST /api/products
export const createProduct = asyncHandler(async (req, res) => {
  const { name, description, price, stock, category, brand, sku, discountPrice, images } = req.body;

  if (!name || !description || !price || !stock || !category) {
    res.status(400);
    throw new Error('Name, description, price, stock aur category zaroori hain');
  }

  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now();

  const product = new Product({
    name,
    slug,
    description,
    price: Number(price),
    discountPrice: Number(discountPrice) || 0,
    stock: Number(stock),
    category,
    brand: brand || '',
    sku: sku || `SKU-${Date.now()}`,
    images: images && images.length > 0 ? images : [],  // ← yeh fix
    vendor: req.user._id,
    isPublished: true,
    isNewArrival: true,
  });

  await product.save();
  
  // Debug log
  console.log('✅ Product created with images:', product.images);
  
  res.status(201).json({ success: true, product });
});

// @desc  Update product
// @route PUT /api/products/:id
export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) { res.status(404); throw new Error('Product not found'); }
  if (product.vendor?.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403); throw new Error('Not authorized');
  }
  Object.assign(product, req.body);
  const updated = await product.save();
  res.json({ success: true, product: updated });
});

// @desc  Delete product
// @route DELETE /api/products/:id
export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) { res.status(404); throw new Error('Product not found'); }
  await product.deleteOne();
  res.json({ success: true, message: 'Product deleted' });
});

// @desc  Get featured products
// @route GET /api/products/featured
export const getFeaturedProducts = asyncHandler(async (req, res) => {
  const products = await Product.find({ isFeatured: true, isPublished: true })
    .limit(8)
    .select('name slug images price discountPrice rating numReviews isFeatured');
  res.json({ success: true, products });
});

// @desc  Get all brands
// @route GET /api/products/brands
export const getBrands = asyncHandler(async (req, res) => {
  const brands = await Product.distinct('brand', { isPublished: true, brand: { $exists: true, $ne: '' } });
  res.json({ success: true, brands });
});
