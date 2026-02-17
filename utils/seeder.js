const mongoose = require('mongoose');
const User = require('../models/User');
const Jersey = require('../models/Jersey');
const Order = require('../models/Order');
const { createSampleUsers } = require('./helpers');

const connectDB = require('../config/database');

const seedData = async () => {
  try {
    // Connect to database
    await connectDB();

    // Clear existing data
    console.log('🗑️  Clearing existing data...');
    await User.deleteMany({});
    await Jersey.deleteMany({});
    await Order.deleteMany({});

    // Create sample users
    console.log('👥 Creating sample users...');
    await createSampleUsers();

    // Create sample jerseys
    console.log('🏈 Creating sample jerseys...');
    const jerseys = [
      {
        name: 'APR FC Home 2025/2026',
        type: 'Jersey',
        year: '2025/2026',
        price: 30000,
        description: 'Official APR FC home jersey for the 2025/2026 season',
        sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
        material: '100% Polyester',
        fabricType: 'Dri-FIT Technology',
        fit: 'Regular',
        careInstructions: 'Machine wash cold, hang dry',
        origin: 'Made in Rwanda',
        features: ['Breathable', 'Quick-dry', 'Moisture-wicking', 'Lightweight'],
        images: ['/api/placeholder/jersey-home-1.jpg'],
        primaryImage: '/api/placeholder/jersey-home-1.jpg',
        stock: 150,
        status: 'Active',
        category: 'Home',
        tags: ['home', '2025', 'official'],
        isFeatured: true
      },
      {
        name: 'APR FC Away 2025/2026',
        type: 'Jersey',
        year: '2025/2026',
        price: 30000,
        description: 'Official APR FC away jersey for the 2025/2026 season',
        sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
        material: '100% Polyester',
        fabricType: 'Dri-FIT Technology',
        fit: 'Regular',
        careInstructions: 'Machine wash cold, hang dry',
        origin: 'Made in Rwanda',
        features: ['Breathable', 'Quick-dry', 'Moisture-wicking', 'Lightweight'],
        images: ['/api/placeholder/jersey-away-1.jpg'],
        primaryImage: '/api/placeholder/jersey-away-1.jpg',
        stock: 120,
        status: 'Active',
        category: 'Away',
        tags: ['away', '2025', 'official'],
        isFeatured: true
      },
      {
        name: 'APR FC Third Kit 2025/2026',
        type: 'Jersey',
        year: '2025/2026',
        price: 32000,
        description: 'Limited edition APR FC third kit for the 2025/2026 season',
        sizes: ['S', 'M', 'L', 'XL'],
        material: '100% Recycled Polyester',
        fabricType: 'Eco-Friendly Fabric',
        fit: 'Slim',
        careInstructions: 'Machine wash cold, hang dry',
        origin: 'Made in Rwanda',
        features: ['Eco-friendly', 'Breathable', 'Quick-dry', 'Limited Edition'],
        images: ['/api/placeholder/jersey-third-1.jpg'],
        primaryImage: '/api/placeholder/jersey-third-1.jpg',
        stock: 50,
        status: 'Active',
        category: 'Third',
        tags: ['third', '2025', 'limited', 'eco-friendly'],
        isFeatured: false,
        isUrgent: true
      },
      {
        name: 'APR FC Training Kit 2025',
        type: 'Training Kit',
        year: '2025',
        price: 25000,
        description: 'Professional training kit for APR FC players and fans',
        sizes: ['XS', 'S', 'M', 'L', 'XL'],
        material: '90% Polyester, 10% Elastane',
        fabricType: 'Performance Fabric',
        fit: 'Regular',
        careInstructions: 'Machine wash cold, hang dry',
        origin: 'Made in Rwanda',
        features: ['Stretch', 'Breathable', 'Quick-dry', 'Durable'],
        images: ['/api/placeholder/training-kit-1.jpg'],
        primaryImage: '/api/placeholder/training-kit-1.jpg',
        stock: 80,
        status: 'Active',
        category: 'Training',
        tags: ['training', '2025', 'performance'],
        isFeatured: false
      },
      {
        name: 'APR FC Goalkeeper Jersey 2025/2026',
        type: 'Jersey',
        year: '2025/2026',
        price: 35000,
        description: 'Special goalkeeper jersey with enhanced padding',
        sizes: ['S', 'M', 'L', 'XL'],
        material: '100% Polyester with Foam Padding',
        fabricType: 'Protective Fabric',
        fit: 'Regular',
        careInstructions: 'Hand wash recommended, air dry',
        origin: 'Made in Rwanda',
        features: ['Protective padding', 'Breathable', 'Moisture-wicking', 'Enhanced grip'],
        images: ['/api/placeholder/gk-jersey-1.jpg'],
        primaryImage: '/api/placeholder/gk-jersey-1.jpg',
        stock: 30,
        status: 'Active',
        category: 'Goalkeeper',
        tags: ['goalkeeper', '2025', 'protective'],
        isFeatured: false
      }
    ];

    const createdJerseys = await Jersey.insertMany(jerseys);
    console.log(`✅ Created ${createdJerseys.length} jerseys`);

    // Create sample orders
    console.log('📦 Creating sample orders...');
    const users = await User.find({ role: 'customer' });
    
    if (users.length > 0 && createdJerseys.length > 0) {
      const orders = [];
      
      for (let i = 0; i < 10; i++) {
        const customer = users[Math.floor(Math.random() * users.length)];
        const jersey = createdJerseys[Math.floor(Math.random() * createdJerseys.length)];
        const quantity = Math.floor(Math.random() * 3) + 1;
        
        const order = {
          orderNumber: `APR-${new Date().getFullYear()}-${String(i + 1).padStart(3, '0')}`,
          customer: {
            userId: customer._id,
            name: `${customer.firstName} ${customer.lastName}`,
            email: customer.email,
            phone: customer.phone,
            type: 'registered'
          },
          items: [{
            jersey: jersey._id,
            name: jersey.name,
            size: ['XS', 'S', 'M', 'L', 'XL', 'XXL'][Math.floor(Math.random() * 6)],
            quantity: quantity,
            price: jersey.price,
            material: jersey.material,
            subtotal: jersey.price * quantity
          }],
          totalAmount: jersey.price * quantity,
          payment: {
            method: 'MTN',
            status: 'Paid',
            transactionId: `MTN${Date.now()}${i}`,
            paidAt: new Date()
          },
          delivery: {
            address: customer.location,
            method: Math.random() > 0.5 ? 'Delivery' : 'Pickup',
            status: ['Pending', 'Processing', 'Shipped', 'Delivered'][Math.floor(Math.random() * 4)],
            estimatedDelivery: new Date(Date.now() + Math.random() * 7 * 24 * 60 * 60 * 1000)
          },
          status: ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered'][Math.floor(Math.random() * 5)],
          isUrgent: Math.random() > 0.8,
          specialInstructions: Math.random() > 0.7 ? 'Handle with care - customer request' : '',
          smsSent: Math.random() > 0.5
        };
        
        orders.push(order);
      }
      
      const createdOrders = await Order.insertMany(orders);
      console.log(`✅ Created ${createdOrders.length} orders`);
    }

    console.log('🎉 Database seeded successfully!');
    console.log('\n📊 Summary:');
    console.log(`   Users: ${await User.countDocuments()}`);
    console.log(`   Jerseys: ${await Jersey.countDocuments()}`);
    console.log(`   Orders: ${await Order.countDocuments()}`);
    
    console.log('\n🔑 Demo Accounts:');
    console.log('   Admin: admin@apr.rw / admin123');
    console.log('   Customer: customer@apr.rw / customer123');
    console.log('   Beneficiary: investor@company.rw / investor123');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

// Run seeder if called directly
if (require.main === module) {
  seedData();
}

module.exports = seedData;
