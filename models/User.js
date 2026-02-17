const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  firstName: {
    type: String,
    required: [true, 'First name is required'],
    trim: true,
    maxlength: [50, 'First name cannot exceed 50 characters']
  },
  lastName: {
    type: String,
    required: [true, 'Last name is required'],
    trim: true,
    maxlength: [50, 'Last name cannot exceed 50 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    trim: true,
    match: [/^\+?\d{10,15}$/, 'Please enter a valid phone number']
  },
  password: {
    type: String,
    required: function() {
      return this.role !== 'guest';
    },
    minlength: [10, 'Password must be at least 10 characters long'],
    match: [/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/, 'Password must contain uppercase, lowercase, and a number'],
    select: false
  },
  role: {
    type: String,
    enum: ['customer', 'beneficiary', 'admin', 'superadmin', 'guest'],
    default: 'customer'
  },
  roles: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Role'
  }],
  directPermissions: [{
    type: String,
    trim: true,
    maxlength: [80, 'Permission cannot exceed 80 characters']
  }],
  status: {
    type: String,
    enum: ['active', 'inactive', 'suspended'],
    default: 'active'
  },
  location: {
    province: {
      type: String,
      required: [true, 'Province is required'],
      trim: true
    },
    district: {
      type: String,
      required: [true, 'District is required'],
      trim: true
    },
    fullAddress: {
      type: String,
      required: [true, 'Full address is required'],
      trim: true,
      maxlength: [200, 'Address cannot exceed 200 characters']
    }
  },
  // Beneficiary specific fields
  beneficiaryInfo: {
    company: {
      type: String,
      required: function() {
        return this.role === 'beneficiary';
      },
      trim: true
    },
    sharePercentage: {
      type: Number,
      required: function() {
        return this.role === 'beneficiary';
      },
      min: [1, 'Share percentage must be at least 1%'],
      max: [100, 'Share percentage cannot exceed 100%']
    },
    investmentAmount: {
      type: Number,
      required: function() {
        return this.role === 'beneficiary';
      },
      min: [0, 'Investment amount must be positive']
    }
  },
  // Admin specific fields
  adminInfo: {
    department: {
      type: String,
      required: function() {
        return this.role === 'admin';
      },
      enum: ['Finance', 'Content Management', 'Order Processing', 'Customer Support', 'IT Support']
    },
    permissions: [{
      type: String,
      enum: ['Full Access', 'Financial Reports', 'User Management', 'Content Updates', 'Product Management', 'Order Processing']
    }]
  },
  // Customer specific fields
  customerInfo: {
    totalOrders: {
      type: Number,
      default: 0
    },
    totalSpent: {
      type: Number,
      default: 0
    },
    lastOrderDate: {
      type: Date
    }
  },
  avatar: {
    type: String,
    default: null
  },
  security: {
    loginAttempts: {
      type: Number,
      default: 0,
      min: [0, 'Login attempts cannot be negative']
    },
    lockUntil: {
      type: Date
    },
    passwordChangedAt: {
      type: Date
    },
    passwordResetToken: {
      type: String,
      select: false
    },
    passwordResetExpires: {
      type: Date,
      select: false
    },
    twoFactorEnabled: {
      type: Boolean,
      default: false
    },
    twoFactorSecret: {
      type: String,
      select: false
    },
    adminOtpCodeHash: {
      type: String,
      select: false
    },
    adminOtpExpiresAt: {
      type: Date,
      select: false
    },
    adminResetOtpCodeHash: {
      type: String,
      select: false
    },
    adminResetOtpExpiresAt: {
      type: Date,
      select: false
    }
  },
  lastLogin: {
    type: Date,
    default: Date.now
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform: (doc, ret) => {
      delete ret.password;
      if (ret.security) {
        delete ret.security.passwordResetToken;
        delete ret.security.passwordResetExpires;
        delete ret.security.twoFactorSecret;
      }
      return ret;
    }
  },
  toObject: { virtuals: true }
});

// Virtual for full name
userSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

// Virtual for combined location
userSchema.virtual('combinedLocation').get(function() {
  return `${this.location.province}, ${this.location.district}`;
});

// Indexes
userSchema.index({ phone: 1 }, { unique: true });
userSchema.index({ role: 1 });
userSchema.index({ status: 1 });
userSchema.index({ 'location.province': 1 });
userSchema.index({ 'location.district': 1 });
userSchema.index({ roles: 1 });

// Pre-save middleware to hash password
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(parseInt(process.env.BCRYPT_ROUNDS) || 12);
    this.password = await bcrypt.hash(this.password, salt);
    if (!this.security) {
      this.security = {};
    }
    this.security.passwordChangedAt = new Date();
    next();
  } catch (error) {
    next(error);
  }
});

// Method to compare password
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Method to update last login
userSchema.methods.updateLastLogin = function() {
  this.lastLogin = new Date();
  return this.save({ validateBeforeSave: false });
};

module.exports = mongoose.model('User', userSchema);
