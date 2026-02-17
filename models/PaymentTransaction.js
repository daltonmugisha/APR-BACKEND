const mongoose = require('mongoose');

const CURRENCIES = ['RWF', 'USD', 'EUR'];

const paymentTransactionSchema = new mongoose.Schema({
  order: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    required: [true, 'Order reference is required']
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  provider: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'PaymentProvider'
  },
  amount: {
    type: Number,
    required: [true, 'Amount is required'],
    min: [0, 'Amount cannot be negative']
  },
  currency: {
    type: String,
    default: 'RWF',
    enum: CURRENCIES,
    maxlength: [5, 'Currency cannot exceed 5 characters']
  },
  status: {
    type: String,
    enum: ['Pending', 'Successful', 'Failed', 'Refunded'],
    default: 'Pending'
  },
  externalId: {
    type: String,
    trim: true,
    maxlength: [120, 'External ID cannot exceed 120 characters']
  },
  paidAt: {
    type: Date
  },
  metadata: {
    type: Object
  }
}, {
  timestamps: true
});

paymentTransactionSchema.index({ order: 1 });
paymentTransactionSchema.index({ status: 1 });
paymentTransactionSchema.index({ externalId: 1 }, { unique: true, sparse: true });
paymentTransactionSchema.index({ paidAt: -1 });

module.exports = mongoose.model('PaymentTransaction', paymentTransactionSchema);
