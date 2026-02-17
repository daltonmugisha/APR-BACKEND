const mongoose = require('mongoose');

const CURRENCIES = ['RWF', 'USD', 'EUR'];

const paymentProviderSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Provider name is required'],
    unique: true,
    trim: true,
    maxlength: [80, 'Provider name cannot exceed 80 characters']
  },
  type: {
    type: String,
    enum: ['MobileMoney', 'Card', 'BankTransfer', 'Cash'],
    required: [true, 'Provider type is required']
  },
  status: {
    type: String,
    enum: ['Active', 'Inactive'],
    default: 'Active'
  },
  currency: {
    type: String,
    default: 'RWF',
    enum: CURRENCIES,
    maxlength: [5, 'Currency cannot exceed 5 characters']
  },
  fees: {
    percent: {
      type: Number,
      min: [0, 'Fee percent cannot be negative']
    },
    fixed: {
      type: Number,
      min: [0, 'Fixed fee cannot be negative']
    }
  },
  settlementDays: {
    type: Number,
    min: [0, 'Settlement days cannot be negative']
  },
  supportedCountries: [{
    type: String,
    trim: true,
    maxlength: [60, 'Country name cannot exceed 60 characters']
  }],
  require3ds: {
    type: Boolean,
    default: false
  },
  pciStatus: {
    type: String,
    enum: ['Compliant', 'Not Compliant', 'Unknown'],
    default: 'Unknown'
  },
  support: {
    email: {
      type: String,
      lowercase: true,
      trim: true,
      match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
    },
    phone: {
      type: String,
      trim: true,
      match: [/^\+?\d{10,15}$/, 'Please enter a valid phone number']
    }
  },
  notes: {
    type: String,
    trim: true,
    maxlength: [500, 'Notes cannot exceed 500 characters']
  }
}, {
  timestamps: true
});

paymentProviderSchema.index({ status: 1 });
paymentProviderSchema.index({ type: 1 });

module.exports = mongoose.model('PaymentProvider', paymentProviderSchema);
