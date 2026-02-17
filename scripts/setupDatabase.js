const mongoose = require('mongoose');

// Import all models
const User = require('./models/User');
const Role = require('./models/Role');
const Jersey = require('./models/Jersey');
const ProductCategory = require('./models/ProductCategory');
const InventoryItem = require('./models/InventoryItem');
const Coupon = require('./models/Coupon');
const Order = require('./models/Order');
const PaymentProvider = require('./models/PaymentProvider');
const PaymentTransaction = require('./models/PaymentTransaction');
const Competition = require('./models/Competition');
const Match = require('./models/Match');
const MatchEvent = require('./models/MatchEvent');
const Player = require('./models/Player');
const Staff = require('./models/Staff');
const Transfer = require('./models/Transfer');
const Trophy = require('./models/Trophy');
const Facility = require('./models/Facility');
const HistoryEntry = require('./models/HistoryEntry');
const Sponsor = require('./models/Sponsor');
const MediaAsset = require('./models/MediaAsset');
const Campaign = require('./models/Campaign');
const NewsArticle = require('./models/NewsArticle');
const FanPulseMetric = require('./models/FanPulseMetric');
const AppSetting = require('./models/AppSetting');
const NotificationTemplate = require('./models/NotificationTemplate');
const Language = require('./models/Language');
const Theme = require('./models/Theme');
const PrivacyPolicy = require('./models/PrivacyPolicy');
const HelpArticle = require('./models/HelpArticle');
const ContactChannel = require('./models/ContactChannel');
const OnboardingStep = require('./models/OnboardingStep');

const connectDB = async () => {
  try {
    const dbURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/apr_database';
    
    await mongoose.connect(dbURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('✅ MongoDB Connected Successfully');
    console.log(`📊 Database: ${mongoose.connection.name}`);
    
    // Create indexes for better performance
    await createIndexes();
    
    return mongoose.connection;
  } catch (error) {
    console.error('❌ Database Connection Error:', error.message);
    process.exit(1);
  }
};

const createIndexes = async () => {
  try {
    // User indexes
    await User.createIndexes([
      { email: 1 }, // Unique email index
      { phone: 1 }, // Unique phone index
      { role: 1 }, // Role-based queries
      { status: 1 }, // Status-based queries
      { 'location.province': 1 }, // Location-based queries
      { 'location.district': 1 },
    ]);

    // Order indexes
    await Order.createIndexes([
      { 'customer.userId': 1 }, // Customer orders
      { status: 1 }, // Order status queries
      { createdAt: -1 }, // Recent orders
      { orderNumber: 1 }, // Order number lookup
    ]);

    // Jersey/Product indexes
    await Jersey.createIndexes([
      { name: 1 }, // Product name search
      { category: 1 }, // Category filtering
      { price: 1 }, // Price range queries
      { status: 1 }, // Available jerseys
      { 'sizes.size': 1 }, // Size availability
    ]);

    // Match indexes
    await Match.createIndexes([
      { competition: 1 }, // Competition filtering
      { date: -1 }, // Recent matches
      { 'teams.home': 1 }, // Home team queries
      { 'teams.away': 1 }, // Away team queries
      { status: 1 }, // Match status
    ]);

    // Payment transaction indexes
    await PaymentTransaction.createIndexes([
      { 'order.id': 1 }, // Order payments
      { status: 1 }, // Payment status
      { createdAt: -1 }, // Recent transactions
      { amount: 1 }, // Amount range queries
    ]);

    console.log('✅ Database indexes created successfully');
  } catch (error) {
    console.error('⚠️ Error creating indexes:', error.message);
  }
};

const seedDatabase = async () => {
  try {
    console.log('🌱 Starting database seeding...');

    // Check if admin user exists
    const existingAdmin = await User.findOne({ email: 'admin@apr.rw' });
    
    if (!existingAdmin) {
      // Create admin user
      const adminUser = new User({
        firstName: 'Admin',
        lastName: 'User',
        email: 'admin@apr.rw',
        phone: '+250788123456',
        password: 'Admin123!@#', // Will be hashed by pre-save middleware
        role: 'admin',
        status: 'active',
        location: {
          province: 'Kigali',
          district: 'Kigali',
          fullAddress: 'KG 123 St, Kigali City'
        },
        adminInfo: {
          department: 'IT Support',
          permissions: ['Full Access']
        }
      });

      await adminUser.save();
      console.log('✅ Admin user created: admin@apr.rw');
    }

    // Create sample roles
    const roles = ['customer', 'admin', 'beneficiary'];
    for (const roleName of roles) {
      const existingRole = await Role.findOne({ name: roleName });
      if (!existingRole) {
        const newRole = new Role({
          name: roleName,
          status: 'Active',
          permissions: roleName === 'admin' ? ['Full Access'] : ['Read Access']
        });
        await newRole.save();
        console.log(`✅ Role created: ${roleName}`);
      }
    }

    // Create sample categories
    const categories = [
      { name: 'Home Jerseys', status: 'Active' },
      { name: 'Away Jerseys', status: 'Active' },
      { name: 'Training Kits', status: 'Active' },
      { name: 'Accessories', status: 'Active' }
    ];

    for (const category of categories) {
      const existingCategory = await ProductCategory.findOne({ name: category.name });
      if (!existingCategory) {
        const newCategory = new ProductCategory(category);
        await newCategory.save();
        console.log(`✅ Category created: ${category.name}`);
      }
    }

    console.log('🎉 Database seeding completed!');
  } catch (error) {
    console.error('❌ Database seeding error:', error.message);
  }
};

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('🔌 Shutting down database connection...');
  await mongoose.connection.close();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('🔌 Shutting down database connection...');
  await mongoose.connection.close();
  process.exit(0);
});

module.exports = {
  connectDB,
  seedDatabase
};
