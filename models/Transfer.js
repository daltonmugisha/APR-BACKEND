const mongoose = require('mongoose');

const CURRENCIES = ['RWF', 'USD', 'EUR'];

const transferSchema = new mongoose.Schema({
  player: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Player',
    required: [true, 'Player reference is required']
  },
  type: {
    type: String,
    enum: ['In', 'Out', 'LoanIn', 'LoanOut'],
    required: [true, 'Transfer type is required']
  },
  fromClub: {
    type: String,
    trim: true,
    maxlength: [120, 'From club cannot exceed 120 characters']
  },
  toClub: {
    type: String,
    trim: true,
    maxlength: [120, 'To club cannot exceed 120 characters']
  },
  fee: {
    type: Number,
    min: [0, 'Fee cannot be negative']
  },
  currency: {
    type: String,
    default: 'RWF',
    enum: CURRENCIES,
    maxlength: [5, 'Currency cannot exceed 5 characters']
  },
  contractYears: {
    type: Number,
    min: [0, 'Contract years cannot be negative']
  },
  status: {
    type: String,
    enum: ['Rumor', 'Negotiation', 'Confirmed', 'Completed'],
    default: 'Rumor'
  },
  transferDate: {
    type: Date
  },
  notes: {
    type: String,
    trim: true,
    maxlength: [500, 'Notes cannot exceed 500 characters']
  },
  profileImage: {
    type: String,
    trim: true
  },
  role: {
    type: String,
    trim: true,
    maxlength: [80, 'Role cannot exceed 80 characters']
  },
  position: {
    type: String,
    trim: true,
    maxlength: [80, 'Position cannot exceed 80 characters']
  }
}, {
  timestamps: true
});

transferSchema.index({ player: 1 });
transferSchema.index({ type: 1 });
transferSchema.index({ status: 1 });
transferSchema.index({ transferDate: -1 });

module.exports = mongoose.model('Transfer', transferSchema);
