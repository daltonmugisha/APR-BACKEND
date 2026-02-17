require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/database');
const User = require('../models/User');

const run = async () => {
  const email = process.argv[2];
  const newPassword = process.argv[3];

  if (!email || !newPassword) {
    console.error('Usage: node scripts/resetSuperadminPassword.js <email> <newPassword>');
    process.exit(1);
  }

  try {
    await connectDB();
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      console.error(`No user found with email: ${email}`);
      process.exit(1);
    }
    if (user.role !== 'superadmin') {
      console.error(`User ${email} is not a superadmin`);
      process.exit(1);
    }

    user.password = newPassword;
    if (!user.security) user.security = {};
    user.security.adminOtpCodeHash = undefined;
    user.security.adminOtpExpiresAt = undefined;
    await user.save();

    console.log(`Password reset successful for superadmin: ${email}`);
  } catch (error) {
    console.error('Reset failed:', error.message);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
  }
};

run();

