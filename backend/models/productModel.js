import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  slug: { type: String, unique: true },
  description: { type: String, required: true },
  shortDescription: String,
  price: { type: Number, required: true, min: 0 },
  discountPrice: { type: Number, default: 0 },
  discountPercent: { type: Number, default: 0 },

  images: [{
    url: String,
    public_id: String,
    alt: String,
  }],

  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
  subCategory: String,
  brand: String,
  tags: [String],

  variants: [{
    name: String,
    options: [String],
  }],

  stock: { type: Number, required: true, default: 0 },
  sku: { type: String },
  lowStockThreshold: { type: Number, default: 5 },

  rating: { type: Number, default: 0 },
  numReviews: { type: Number, default: 0 },

  vendor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },

  weight: Number,
  dimensions: { length: Number, width: Number, height: Number },
  freeShipping: { type: Boolean, default: false },

  metaTitle: String,
  metaDescription: String,
  metaKeywords: [String],

  isPublished: { type: Boolean, default: true },
  isFeatured: { type: Boolean, default: false },
  // renamed from isNew to avoid Mongoose reserved word conflict
  isNewArrival: { type: Boolean, default: true },

  views: { type: Number, default: 0 },
  salesCount: { type: Number, default: 0 },

}, {
  timestamps: true,
  suppressReservedKeysWarning: true,
});

// Auto-generate slug
productSchema.pre('save', function (next) {
  if (this.isModified('name') && !this.slug) {
    this.slug = this.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now();
  }
  if (this.discountPrice > 0 && this.price > 0) {
    this.discountPercent = Math.round(((this.price - this.discountPrice) / this.price) * 100);
  }
  next();
});

productSchema.virtual('effectivePrice').get(function () {
  return this.discountPrice > 0 ? this.discountPrice : this.price;
});

productSchema.index({ name: 'text', description: 'text', tags: 'text' });
productSchema.index({ category: 1, price: 1, rating: -1 });

export default mongoose.model('Product', productSchema);
