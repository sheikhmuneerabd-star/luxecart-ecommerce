import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, minlength: 6 },
  avatar: { type: String, default: '' },
  role: { type: String, enum: ['user', 'vendor', 'admin'], default: 'user' },

  // Social login
  googleId: String,
  facebookId: String,

  // Profile
  phone: String,
  addresses: [{
    label: { type: String, default: 'Home' },
    street: String,
    city: String,
    state: String,
    country: { type: String, default: 'Pakistan' },
    zip: String,
    isDefault: { type: Boolean, default: false },
  }],

  // Wishlist
  wishlist: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],

  // Recently viewed
  recentlyViewed: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],

  // Email verification
  isEmailVerified: { type: Boolean, default: false },
  emailVerifyToken: String,
  emailVerifyExpire: Date,

  // Password reset
  resetPasswordToken: String,
  resetPasswordExpire: Date,

  // Notifications
  notifications: {
    email: { type: Boolean, default: true },
    sms: { type: Boolean, default: false },
    push: { type: Boolean, default: true },
  },

  isActive: { type: Boolean, default: true },
}, { timestamps: true });

// Hash password before save
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Add to recently viewed (max 10)
userSchema.methods.addToRecentlyViewed = async function (productId) {
  this.recentlyViewed = this.recentlyViewed.filter(
    id => id.toString() !== productId.toString()
  );
  this.recentlyViewed.unshift(productId);
  if (this.recentlyViewed.length > 10) this.recentlyViewed.pop();
  await this.save();
};

export default mongoose.model('User', userSchema);
