# 🛒 LuxeCart — Premium MERN E-Commerce Platform

A full-stack, production-ready e-commerce platform built with MongoDB, Express, React, and Node.js.

---

## ✨ Features

- **Modern Premium UI** — Dark luxury theme with gold accents, Framer Motion animations
- **Full Auth System** — JWT, bcrypt, cookie-based sessions, password reset via email
- **Product Management** — Categories, variants, image gallery, reviews & ratings
- **Advanced Search** — Full-text search, price filters, rating filter, sorting
- **Shopping Cart** — Persistent Redux cart with quantity controls
- **Wishlist & Compare** — Save favorites and compare up to 4 products side-by-side
- **Multi-step Checkout** — Shipping → Payment → Review flow
- **Payment Methods** — Stripe, PayPal, JazzCash, Easypaisa, Cash on Delivery
- **Order Tracking** — Real-time status timeline for every order
- **Return & Refund** — Customer-initiated return requests
- **Coupon System** — Percentage and fixed-amount discount codes
- **Admin Dashboard** — Analytics, product/order/user/coupon management
- **Multi-vendor Ready** — Vendor role with own product management
- **AI Recommendations** — Personalized product suggestions based on browsing history
- **Email Notifications** — Order confirmation, status updates, password reset
- **PWA Ready** — Mobile-first, installable progressive web app
- **SEO Friendly** — SSR-ready structure with meta tags
- **Security** — Helmet, CORS, rate limiting, input validation, PCI-ready

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, Tailwind CSS, Framer Motion |
| State | Redux Toolkit, Redux Persist |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Auth | JWT, bcryptjs, HTTP-only cookies |
| Payments | Stripe, PayPal |
| Images | Cloudinary |
| Email | Nodemailer |
| Security | Helmet, express-rate-limit, cors |

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or MongoDB Atlas)
- npm or yarn

---

### 1. Clone / Extract Project

```bash
cd luxecart
```

---

### 2. Backend Setup

```bash
cd backend
npm install
```

Create `.env` file (copy from `.env.example`):
```bash
cp .env.example .env
```

Edit `.env` with your values:
```env
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://localhost:27017/luxecart
JWT_SECRET=your_super_secret_key_here

STRIPE_SECRET_KEY=sk_test_your_stripe_key

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_gmail_app_password
EMAIL_FROM=LuxeCart <noreply@luxecart.com>
```

Seed the database with sample data:
```bash
npm run seed
```

Start backend:
```bash
npm run dev
```
Backend runs at: `http://localhost:5000`

**Admin credentials after seeding:**
- Email: `admin@luxecart.com`
- Password: `Admin@123456`

---

### 3. Frontend Setup

```bash
cd ../frontend
npm install
npm run dev
```

Frontend runs at: `http://localhost:5173`

---

## 📁 Project Structure

```
luxecart/
├── backend/
│   ├── config/          # MongoDB connection
│   ├── controllers/     # Business logic
│   │   ├── userController.js
│   │   ├── productController.js
│   │   └── orderController.js
│   ├── middleware/      # Auth, error handling
│   ├── models/          # Mongoose schemas
│   │   ├── userModel.js
│   │   ├── productModel.js
│   │   ├── orderModel.js
│   │   └── otherModels.js  (Category, Review, Coupon)
│   ├── routes/          # Express routes
│   ├── utils/           # Email, seeder
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── layout/      # Navbar, Footer, Layout
    │   │   ├── product/     # ProductCard
    │   │   ├── cart/        # CartDrawer
    │   │   ├── common/      # StarRating, Spinner, Pagination
    │   │   └── admin/       # AdminLayout
    │   ├── pages/
    │   │   ├── HomePage.jsx
    │   │   ├── ProductsPage.jsx
    │   │   ├── ProductDetailPage.jsx
    │   │   ├── CartPage.jsx
    │   │   ├── CheckoutPage.jsx
    │   │   ├── LoginPage.jsx  (+ RegisterPage)
    │   │   ├── OrdersPage.jsx (+ OrderDetail, OrderSuccess, Profile)
    │   │   ├── WishlistPage.jsx
    │   │   ├── ComparePage.jsx
    │   │   └── admin/
    │   │       └── AdminDashboard.jsx (+ Products, Orders, Users, Coupons)
    │   ├── redux/
    │   │   ├── store.js
    │   │   └── slices/allSlices.js
    │   └── utils/
    │       ├── api.js       # Axios instance
    │       └── helpers.js   # formatPrice, formatDate, etc.
    ├── tailwind.config.js
    ├── vite.config.js
    └── package.json
```

---

## 🔑 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/users/register` | Register user |
| POST | `/api/users/login` | Login |
| POST | `/api/users/logout` | Logout |
| GET | `/api/users/profile` | Get profile (protected) |
| PUT | `/api/users/profile` | Update profile (protected) |
| POST | `/api/users/forgot-password` | Send reset email |
| PUT | `/api/users/reset-password/:token` | Reset password |

### Products
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/products` | Get all (with search & filters) |
| GET | `/api/products/featured` | Get featured |
| GET | `/api/products/recommendations` | AI recommendations |
| GET | `/api/products/:slug` | Single product |
| GET | `/api/products/:id/related` | Related products |
| POST | `/api/products` | Create (vendor/admin) |
| PUT | `/api/products/:id` | Update (vendor/admin) |
| DELETE | `/api/products/:id` | Delete (admin) |

### Orders
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/orders` | Create order (protected) |
| GET | `/api/orders/mine` | My orders (protected) |
| GET | `/api/orders/:id` | Order detail (protected) |
| PUT | `/api/orders/:id/status` | Update status (admin) |
| POST | `/api/orders/:id/return` | Request return |

### Admin
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/analytics` | Sales analytics |
| GET | `/api/admin/orders` | All orders |
| GET | `/api/admin/users` | All users |

---

## 💡 Adding Stripe Payment

1. Get your Stripe publishable key from dashboard.stripe.com
2. Add to frontend `.env`:
```
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_your_key
```
3. In `CheckoutPage.jsx`, wrap with `<Elements stripe={loadStripe(key)}>` and use `CardElement`

---

## 🌙 Dark/Light Mode

Currently defaults to dark luxury mode. To add toggle:
- Add `dark` class to `<html>` dynamically
- Use Tailwind's `dark:` variants in components

---

## 📱 PWA Setup

Add to `vite.config.js`:
```bash
npm install vite-plugin-pwa
```
```js
import { VitePWA } from 'vite-plugin-pwa'
plugins: [react(), VitePWA({ registerType: 'autoUpdate' })]
```

---

## 🚀 Production Deployment

### Backend (Railway / Render / VPS)
```bash
NODE_ENV=production
npm start
```

### Frontend (Vercel / Netlify)
```bash
npm run build
# Deploy /dist folder
```

---

## 📞 Support

Built by LuxeCart Team. For questions: support@luxecart.com

---

**© 2026 LuxeCart. Premium Shopping Experience.**
