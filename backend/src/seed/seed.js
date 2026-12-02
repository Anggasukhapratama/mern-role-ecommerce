import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import User, { ROLES } from '../models/User.js';
import Product from '../models/Product.js';

dotenv.config();

const seedUsers = [
  {
    name: 'Admin User',
    email: 'admin@example.com',
    password: 'Password123!',
    role: ROLES.ADMIN,
  },
  {
    name: 'Sarah Sales',
    email: 'sales@example.com',
    password: 'Password123!',
    role: ROLES.SALES_PERSON,
  },
  {
    name: 'David Seller',
    email: 'sales2@example.com',
    password: 'Password123!',
    role: ROLES.SALES_PERSON,
  },
  {
    name: 'Regular Shopper',
    email: 'user@example.com',
    password: 'Password123!',
    role: ROLES.USER,
  },
];

const sampleProducts = (sales1Id, sales2Id, adminId) => [
  {
    name: 'Wireless Noise-Cancelling Headphones',
    description: 'Over-ear Bluetooth 5.3 headphones with 40-hour battery life and active noise cancellation.',
    price: 4999,
    category: 'Electronics',
    stock: 25,
    imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop',
    seller: sales1Id,
  },
  {
    name: 'Minimalist Mechanical Keyboard',
    description: 'Compact 75% hot-swappable mechanical keyboard with tactile switches and white backlight.',
    price: 3499,
    category: 'Electronics',
    stock: 18,
    imageUrl: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&auto=format&fit=crop',
    seller: sales1Id,
  },
  {
    name: 'Classic Leather Backpack',
    description: 'Water-resistant everyday laptop backpack with padded 16-inch compartment and brass zippers.',
    price: 2799,
    category: 'Fashion',
    stock: 15,
    imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&fit=crop',
    seller: sales2Id,
  },
  {
    name: 'Running Sneakers Pro',
    description: 'Lightweight breathable mesh running shoes with responsive foam cushioning.',
    price: 3299,
    category: 'Footwear',
    stock: 30,
    imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop',
    seller: sales2Id,
  },
  {
    name: 'Ceramic Pour-Over Coffee Set',
    description: 'Handcrafted matte ceramic dripper and server for clean, aromatic morning brews.',
    price: 1599,
    category: 'Home & Kitchen',
    stock: 40,
    imageUrl: 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?w=800&auto=format&fit=crop',
    seller: adminId,
  },
  {
    name: 'Smart Fitness Watch',
    description: 'AMOLED display smartwatch with heart-rate tracking, GPS, and 7-day battery life.',
    price: 5999,
    category: 'Electronics',
    stock: 20,
    imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop',
    seller: sales1Id,
  },
];

const runSeed = async () => {
  try {
    await connectDB();

    const createdUsers = {};
    for (const u of seedUsers) {
      let existing = await User.findOne({ email: u.email });
      if (!existing) {
        existing = await User.create(u);
        console.log(`Created user: ${u.email} (${u.role})`);
      } else {
        console.log(`User already exists: ${u.email} (${existing.role})`);
      }
      createdUsers[u.email] = existing;
    }

    const existingProductCount = await Product.countDocuments();
    if (existingProductCount === 0) {
      const products = sampleProducts(
        createdUsers['sales@example.com']._id,
        createdUsers['sales2@example.com']._id,
        createdUsers['admin@example.com']._id
      );
      await Product.insertMany(products);
      console.log(`Inserted ${products.length} sample products.`);
    } else {
      console.log(`Skipping product seed (${existingProductCount} products already exist).`);
    }

    console.log('Seed completed successfully.');
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  }
};

runSeed();
