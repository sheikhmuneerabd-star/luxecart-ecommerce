import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/userModel.js';
import Product from '../models/productModel.js';
import { Category } from '../models/otherModels.js';

dotenv.config();
mongoose.connect(process.env.MONGO_URI);

const categories = [
  { name: 'Electronics', description: 'Latest gadgets and electronics' },
  { name: 'Fashion', description: 'Clothing and accessories' },
  { name: 'Home & Living', description: 'Furniture and home decor' },
  { name: 'Sports', description: 'Sports equipment and activewear' },
  { name: 'Beauty', description: 'Skincare and cosmetics' },
];

const seedDB = async () => {
  try {
    // Drop collections completely to remove old indexes
    await User.deleteMany();
    await Category.deleteMany();

    // Drop products collection entirely to clear slug index
    try {
      await mongoose.connection.db.collection('products').drop();
      console.log('🗑️  Products collection dropped');
    } catch (e) {
      console.log('ℹ️  Products collection did not exist');
    }

    console.log('🗑️  Cleared existing data');

    // Create categories
    const createdCats = await Category.insertMany(categories);
    console.log(`✅ Created ${createdCats.length} categories`);

    // Create admin user
    const admin = await User.create({
      name: 'Admin User',
      email: process.env.ADMIN_EMAIL || 'admin@luxecart.com',
      password: 'Admin@123456',
      role: 'admin',
      isEmailVerified: true,
    });
    console.log(`✅ Admin created: ${admin.email}`);

    const electronicsId = createdCats[0]._id;
    const fashionId = createdCats[1]._id;
    const sportsId = createdCats[3]._id;

    // Create products one by one using .save() so pre-save hook runs
    const productsData = [
      {
        name: 'iPhone 15 Pro Max',
        description: 'Latest Apple flagship with titanium design and A17 Pro chip.',
        shortDescription: 'Apple A17 Pro, 48MP camera, titanium frame',
        price: 399999,
        discountPrice: 379999,
        category: electronicsId,
        brand: 'Apple',
        stock: 50,
        isFeatured: true,
        images: [{ url: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=600', alt: 'iPhone 15' }],
        tags: ['smartphone', 'apple', 'flagship'],
        sku: 'APPLE-IP15PM',
      },
      {
        name: 'Samsung Galaxy S24 Ultra',
        description: 'Samsung premium flagship with S Pen and 200MP camera.',
        shortDescription: '200MP camera, built-in S Pen, Galaxy AI',
        price: 349999,
        discountPrice: 329999,
        category: electronicsId,
        brand: 'Samsung',
        stock: 40,
        isFeatured: true,
        images: [{ url: 'https://placehold.co/600x600?text=Samsung+S24', alt: 'Samsung S24' }],
        tags: ['smartphone', 'samsung', 'flagship'],
        sku: 'SAM-S24U',
      },
      {
        name: 'Sony WH-1000XM5',
        description: 'Industry-leading noise cancelling headphones with 30-hour battery.',
        shortDescription: 'ANC, 30hr battery, multipoint connection',
        price: 89999,
        discountPrice: 74999,
        category: electronicsId,
        brand: 'Sony',
        stock: 80,
        images: [{ url: 'https://placehold.co/600x600?text=Sony+Headphones', alt: 'Sony WH1000XM5' }],
        tags: ['headphones', 'sony', 'anc'],
        sku: 'SONY-WH5',
      },
      {
        name: 'Premium Leather Jacket',
        description: 'Genuine leather jacket with classic biker design. Timeless style.',
        shortDescription: 'Genuine leather, classic biker cut, zip pockets',
        price: 24999,
        discountPrice: 19999,
        category: fashionId,
        brand: 'LuxeWear',
        stock: 30,
        images: [{ url: 'https://placehold.co/600x600?text=Leather+Jacket', alt: 'Leather Jacket' }],
        tags: ['jacket', 'leather', 'fashion'],
        sku: 'LW-LJ001',
      },
      {
        name: 'MacBook Pro 16 M3 Max',
        description: 'Supercharged for pros. The most powerful MacBook Pro ever.',
        shortDescription: 'M3 Max chip, 16 inch Liquid Retina XDR, 22hr battery',
        price: 699999,
        discountPrice: 0,
        category: electronicsId,
        brand: 'Apple',
        stock: 20,
        isFeatured: true,
        images: [{ url: 'https://placehold.co/600x600?text=MacBook+Pro', alt: 'MacBook Pro' }],
        tags: ['laptop', 'apple', 'macbook'],
        sku: 'APPLE-MBP16M3',
      },
      {
        name: 'Nike Air Max 270',
        description: 'Nike first lifestyle Air Max brings a large window of visible cushioning.',
        shortDescription: 'Max Air unit, foam midsole, mesh upper',
        price: 22999,
        discountPrice: 17999,
        category: sportsId,
        brand: 'Nike',
        stock: 100,
        isFeatured: true,
        images: [{ url: 'https://placehold.co/600x600?text=Nike+Air+Max', alt: 'Nike Air Max 270' }],
        tags: ['shoes', 'nike', 'running'],
        sku: 'NK-AM270',
      },
    ];

    // Save one by one so pre-save hook (slug generation) runs
    for (const data of productsData) {
      const product = new Product(data);
      await product.save();
      console.log(`  ✅ Product: ${product.name} | slug: ${product.slug}`);
    }

    console.log(`\n✅ Created ${productsData.length} products`);
    console.log('\n🎉 Database seeded successfully!');
    console.log('📧 Admin: admin@luxecart.com | Password: Admin@123456');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding failed:', err.message);
    process.exit(1);
  }
};

seedDB();
