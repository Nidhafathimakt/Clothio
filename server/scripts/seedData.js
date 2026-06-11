require('dotenv').config();
const connectDB = require('../config/db');
const Category = require('../models/Category');
const Product = require('../models/Product');

const categories = [
  { name: 'Dresses', slug: 'dresses', description: 'Elegant dresses for every occasion', image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=400' },
  { name: 'Tops', slug: 'tops', description: 'Stylish tops and blouses', image: 'https://images.unsplash.com/photo-1564257631407-4deb1f99d992?w=400' },
  { name: 'Bottoms', slug: 'bottoms', description: 'Skirts, pants and more', image: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=400' },
  { name: 'Accessories', slug: 'accessories', description: 'Bags, jewelry and accessories', image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=400' },
];

const seedData = async () => {
  await connectDB();

  const existing = await Category.countDocuments();
  if (existing > 0) {
    console.log('Data already seeded');
    process.exit(0);
  }

  const createdCategories = await Category.insertMany(categories);

  const products = [
    {
      name: 'Rose Gold Evening Gown',
      description: 'Elegant floor-length gown with rose gold accents, perfect for formal events.',
      price: 4999,
      discount: 15,
      images: ['https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=600'],
      sizes: ['S', 'M', 'L', 'XL'],
      colors: ['Rose Gold', 'Blush Pink'],
      stock: 25,
      category: createdCategories[0]._id,
      brand: 'Clothio Premium',
      tags: ['evening', 'gown', 'formal'],
      isFeatured: true,
    },
    {
      name: 'Silk Wrap Dress',
      description: 'Flowing silk wrap dress in soft blush pink. Flattering for all body types.',
      price: 3499,
      discount: 10,
      images: ['https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600'],
      sizes: ['XS', 'S', 'M', 'L'],
      colors: ['Blush Pink', 'Ivory'],
      stock: 40,
      category: createdCategories[0]._id,
      brand: 'Clothio',
      tags: ['dress', 'silk', 'casual'],
      isFeatured: true,
    },
    {
      name: 'Pearl Embellished Blouse',
      description: 'Delicate blouse with pearl detailing. Perfect for office or brunch.',
      price: 1999,
      discount: 0,
      images: ['https://images.unsplash.com/photo-1564257631407-4deb1f99d992?w=600'],
      sizes: ['S', 'M', 'L'],
      colors: ['White', 'Black'],
      stock: 50,
      category: createdCategories[1]._id,
      brand: 'Clothio',
      tags: ['blouse', 'office', 'pearl'],
    },
    {
      name: 'High-Waist Palazzo Pants',
      description: 'Comfortable high-waist palazzo pants in premium fabric.',
      price: 2499,
      discount: 20,
      images: ['https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=600'],
      sizes: ['S', 'M', 'L', 'XL'],
      colors: ['Black', 'Beige', 'Navy'],
      stock: 35,
      category: createdCategories[2]._id,
      brand: 'Clothio',
      tags: ['pants', 'palazzo', 'casual'],
    },
    {
      name: 'Structured Mini Handbag',
      description: 'Elegant structured mini handbag in rose gold hardware.',
      price: 2999,
      discount: 5,
      images: ['https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600'],
      sizes: ['One Size'],
      colors: ['Black', 'Tan', 'Blush'],
      stock: 60,
      category: createdCategories[3]._id,
      brand: 'Clothio Accessories',
      tags: ['bag', 'handbag', 'accessories'],
      isFeatured: true,
    },
  ];

  await Product.insertMany(products);
  console.log('Seed data created successfully');
  process.exit(0);
};

seedData().catch((err) => {
  console.error(err);
  process.exit(1);
});
