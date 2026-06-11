const User = require('../models/User');
const Category = require('../models/Category');
const Product = require('../models/Product');
const SubscriptionPlan = require('../models/SubscriptionPlan');
const RentalProduct = require('../models/RentalProduct');
const logger = require('./logger');

const ensureDevSeed = async () => {
  const userCount = await User.countDocuments();
  if (userCount > 0) return;

  logger.info('No users found — seeding default super admin and sample data...');

  const email = process.env.SUPER_ADMIN_EMAIL || 'superadmin@clothio.com';
  const password = process.env.SUPER_ADMIN_PASSWORD || 'SuperAdmin@123';
  const name = process.env.SUPER_ADMIN_NAME || 'Super Admin';

  await User.create({
    name,
    email,
    password,
    role: 'superAdmin',
    phone: '',
    status: 'active',
  });

  logger.info(`Super admin ready — email: ${email} | password: ${password}`);

  const categoryCount = await Category.countDocuments();
  if (categoryCount === 0) {
    const categoryData = [
      { name: 'Dresses', slug: 'dresses', description: 'Elegant dresses for every occasion', image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=400' },
      { name: 'Tops', slug: 'tops', description: 'Stylish tops and blouses', image: 'https://images.unsplash.com/photo-1564257631407-4deb1f99d992?w=400' },
      { name: 'Bottoms', slug: 'bottoms', description: 'Skirts, pants and more', image: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=400' },
      { name: 'Accessories', slug: 'accessories', description: 'Bags, jewelry and accessories', image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=400' },
    ];
    const categories = await Category.insertMany(categoryData);

    await Product.insertMany([
      {
        name: 'Rose Gold Evening Gown',
        description: 'Elegant floor-length gown with rose gold accents.',
        price: 4999,
        discount: 15,
        images: ['https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=600'],
        sizes: ['S', 'M', 'L', 'XL'],
        colors: ['Rose Gold', 'Blush Pink'],
        stock: 25,
        category: categories[0]._id,
        brand: 'Clothio Premium',
        isFeatured: true,
      },
      {
        name: 'Silk Wrap Dress',
        description: 'Flowing silk wrap dress in soft blush pink.',
        price: 3499,
        discount: 10,
        images: ['https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600'],
        sizes: ['XS', 'S', 'M', 'L'],
        colors: ['Blush Pink', 'Ivory'],
        stock: 40,
        category: categories[0]._id,
        brand: 'Clothio',
        isFeatured: true,
      },
    ]);

    logger.info('Sample categories and products seeded');
  }

  const planCount = await SubscriptionPlan.countDocuments();
  if (planCount === 0) {
    await SubscriptionPlan.insertMany([
      {
        name: 'Style Basic', slug: 'basic', price: 499, durationDays: 30,
        description: 'Essential fashion perks',
        benefits: ['5% off on all products', 'Free shipping on orders above ₹999', 'Basic AI styling tips'],
        features: { aiStylist: false, freeShipping: true },
      },
      {
        name: 'Style Premium', slug: 'premium', price: 999, durationDays: 30, isPopular: true,
        description: 'Full AI stylist access + exclusive perks',
        benefits: ['AI Fashion Stylist access', '10% off rentals', '15% off laundry', 'Priority support', 'Early access to new collections'],
        features: { aiStylist: true, prioritySupport: true, freeShipping: true, rentalDiscount: 10, laundryDiscount: 15 },
      },
      {
        name: 'Style Elite', slug: 'elite', price: 1999, durationDays: 30,
        description: 'Ultimate luxury experience',
        benefits: ['Unlimited AI styling', '20% off everything', 'Free rental insurance', 'Personal stylist chat', 'VIP event invites'],
        features: { aiStylist: true, prioritySupport: true, freeShipping: true, rentalDiscount: 20, laundryDiscount: 20 },
      },
    ]);
    logger.info('Subscription plans seeded');
  }

  const rentalCount = await RentalProduct.countDocuments();
  if (rentalCount === 0) {
    await RentalProduct.insertMany([
      { name: 'Designer Evening Gown', brand: 'Vera Wang', category: 'dress', pricePerDay: 899, retailPrice: 45000, images: ['https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=600'], sizes: ['S', 'M', 'L'], colors: ['Black', 'Navy'], stock: 3, isFeatured: true },
      { name: 'Sequin Cocktail Dress', brand: 'Elie Saab', category: 'dress', pricePerDay: 699, retailPrice: 35000, images: ['https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600'], sizes: ['XS', 'S', 'M'], colors: ['Gold', 'Silver'], stock: 2, isFeatured: true },
      { name: 'Embellished Bridal Lehenga', brand: 'Sabyasachi', category: 'dress', pricePerDay: 1299, retailPrice: 120000, images: ['https://images.unsplash.com/photo-1610030469668-8e4a7c2f1e1f?w=600'], sizes: ['S', 'M', 'L'], colors: ['Red', 'Maroon'], stock: 2 },
      { name: 'Structured Mini Handbag', brand: 'Clothio', category: 'handbag', pricePerDay: 299, retailPrice: 8000, images: ['https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600'], sizes: ['One Size'], colors: ['Black', 'Tan'], stock: 5, isFeatured: true },
      { name: 'Pearl Statement Earrings', brand: 'Clothio', category: 'accessory', pricePerDay: 149, retailPrice: 3000, images: ['https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=600'], sizes: ['One Size'], colors: ['Gold', 'Silver'], stock: 8 },
    ]);
    logger.info('Rental products seeded');
  }
};

module.exports = ensureDevSeed;
