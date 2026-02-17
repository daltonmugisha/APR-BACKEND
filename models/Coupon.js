const mongoose = require('mongoose');

const couponSchema = new mongoose.Schema({
  code: {
    type: String,
    required: [true, 'Coupon code is required'],
    unique: true,
    uppercase: true,
    set: (value) => (typeof value === 'string' ? value.toUpperCase() : value),
    trim: true,
    maxlength: [20, 'Coupon code cannot exceed 20 characters']
  },
  type: {
    type: String,
    enum: ['Percent', 'Fixed'],
    required: [true, 'Coupon type is required']
  },
  value: {
    type: Number,
    required: [true, 'Discount value is required'],
    min: [0, 'Discount value cannot be negative']
  },
  minOrder: {
    type: Number,
    min: [0, 'Minimum order cannot be negative']
  },
  maxDiscount: {
    type: Number,
    min: [0, 'Maximum discount cannot be negative']
  },
  usageLimit: {
    type: Number,
    min: [0, 'Usage limit cannot be negative']
  },
  perUserLimit: {
    type: Number,
    min: [0, 'Per user limit cannot be negative']
  },
  startDate: {
    type: Date
  },
  endDate: {
    type: Date
  },
  channels: [{
    type: String,
    enum: ['InApp', 'Web', 'POS']
  }],
  eligibleCategories: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ProductCategory'
  }],
  eligibleProducts: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Jersey'
  }],
  status: {
    type: String,
    enum: ['Active', 'Scheduled', 'Expired', 'Inactive'],
    default: 'Active'
  },
  notes: {
    type: String,
    trim: true,
    maxlength: [500, 'Notes cannot exceed 500 characters']
  }
}, {
  timestamps: true
});

couponSchema.index({ status: 1 });
couponSchema.index({ startDate: 1, endDate: 1 });

couponSchema.pre('validate', function(next) {
  if (this.startDate && this.endDate && this.startDate > this.endDate) {
    return next(new Error('Start date must be before end date.'));
  }
  if (this.type === 'Percent' && this.value > 100) {
    return next(new Error('Percent discount cannot exceed 100.'));
  }
  next();
});

module.exports = mongoose.model('Coupon', couponSchema);
