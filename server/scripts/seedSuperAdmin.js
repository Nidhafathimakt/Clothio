require('dotenv').config();
const connectDB = require('../config/db');
const User = require('../models/User');

const seedSuperAdmin = async () => {
  await connectDB();

  const email = process.env.SUPER_ADMIN_EMAIL || 'superadmin@clothio.com';
  const password = process.env.SUPER_ADMIN_PASSWORD || 'SuperAdmin@123';
  const name = process.env.SUPER_ADMIN_NAME || 'Super Admin';

  const existing = await User.findOne({ email });
  if (existing) {
    console.log('Super admin already exists:', email);
    process.exit(0);
  }

  await User.create({
    name,
    email,
    password,
    role: 'superAdmin',
    phone: '',
    status: 'active',
  });

  console.log('Super admin created successfully');
  console.log('Email:', email);
  console.log('Password:', password);
  process.exit(0);
};

seedSuperAdmin().catch((err) => {
  console.error(err);
  process.exit(1);
});
