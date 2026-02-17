const mongoose = require('mongoose');

const sponsorSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Sponsor name is required'],
    trim: true,
    maxlength: [120, 'Sponsor name cannot exceed 120 characters']
  },
  tier: {
    type: String,
    enum: ['Main', 'Official', 'Partner'],
    required: [true, 'Tier is required']
  },
  category: {
    type: String,
    trim: true,
    maxlength: [80, 'Category cannot exceed 80 characters']
  },
  status: {
    type: String,
    enum: ['Active', 'Inactive'],
    default: 'Active'
  },
  contract: {
    startDate: { type: Date },
    endDate: { type: Date },
    value: { type: Number, min: 0 },
    renewal: { type: String, trim: true, maxlength: 40 }
  },
  rights: {
    type: String,
    trim: true,
    maxlength: [300, 'Rights cannot exceed 300 characters']
  },
  placements: {
    type: String,
    trim: true,
    maxlength: [300, 'Placements cannot exceed 300 characters']
  },
  deliverables: {
    type: String,
    trim: true,
    maxlength: [500, 'Deliverables cannot exceed 500 characters']
  },
  contact: {
    name: { type: String, trim: true, maxlength: 80 },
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
  }
}, {
  timestamps: true
});

sponsorSchema.index({ name: 1 }, { unique: true });
sponsorSchema.index({ tier: 1 });
sponsorSchema.index({ status: 1 });

sponsorSchema.pre('validate', function(next) {
  if (this.contract?.startDate && this.contract?.endDate && this.contract.startDate > this.contract.endDate) {
    return next(new Error('Contract start date must be before end date.'));
  }
  next();
});

module.exports = mongoose.model('Sponsor', sponsorSchema);
