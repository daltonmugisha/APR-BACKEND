const jwt = require('jsonwebtoken');
const User = require('../models/User');

const generateToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  );
};

const sendTokenResponse = (user, statusCode, res) => {
  const token = generateToken(user._id);
  
  const options = {
    expires: new Date(
      Date.now() + (process.env.JWT_COOKIE_EXPIRE || 7) * 24 * 60 * 60 * 1000
    ),
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict'
  };

  res
    .status(statusCode)
    .cookie('token', token, options)
    .json({
      success: true,
      token,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        status: user.status,
        location: user.location,
        avatar: user.avatar,
        fullName: user.fullName
      }
    });
};

const createSampleUsers = async () => {
  try {
    const users = [
      {
        firstName: 'Admin',
        lastName: 'User',
        email: 'admin@apr.rw',
        phone: '+250788123456',
        password: 'admin123',
        role: 'admin',
        location: {
          province: 'Kigali',
          district: 'Kigali',
          fullAddress: 'KG 123 St, Kigali City'
        },
        adminInfo: {
          department: 'IT Support',
          permissions: ['Full Access']
        }
      },
      {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        phone: '+250788123457',
        password: 'password123',
        role: 'customer',
        location: {
          province: 'Kigali',
          district: 'Kigali',
          fullAddress: 'KN 456 Ave, Kigali City'
        }
      },
      {
        firstName: 'Investor',
        lastName: 'One',
        email: 'investor@company.rw',
        phone: '+250788123458',
        password: 'investor123',
        role: 'beneficiary',
        location: {
          province: 'Kigali',
          district: 'Kigali',
          fullAddress: 'NY 789 Rd, Kigali City'
        },
        beneficiaryInfo: {
          company: 'Investment Company Ltd',
          sharePercentage: 15,
          investmentAmount: 50000000
        }
      }
    ];

    for (const userData of users) {
      const existingUser = await User.findOne({ email: userData.email });
      if (!existingUser) {
        await User.create(userData);
        console.log(`✅ Created sample user: ${userData.email}`);
      }
    }
  } catch (error) {
    console.error('❌ Error creating sample users:', error.message);
  }
};

const formatErrorResponse = (error) => {
  if (error.name === 'ValidationError') {
    const errors = Object.values(error.errors).map(err => err.message);
    return {
      success: false,
      message: 'Validation Error',
      errors
    };
  }

  if (error.code === 11000) {
    const field = Object.keys(error.keyValue)[0];
    return {
      success: false,
      message: `${field} already exists`
    };
  }

  if (error.name === 'CastError') {
    return {
      success: false,
      message: 'Resource not found'
    };
  }

  return {
    success: false,
    message: error.message || 'Internal Server Error'
  };
};

const paginate = (page = 1, limit = 10) => {
  const skip = (page - 1) * limit;
  return { skip, limit: parseInt(limit) };
};

const createPaginationResponse = (data, page, limit, total) => {
  const totalPages = Math.ceil(total / limit);
  
  return {
    success: true,
    data,
    pagination: {
      currentPage: parseInt(page),
      totalPages,
      totalItems: total,
      itemsPerPage: parseInt(limit),
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1
    }
  };
};

module.exports = {
  generateToken,
  sendTokenResponse,
  createSampleUsers,
  formatErrorResponse,
  paginate,
  createPaginationResponse
};
