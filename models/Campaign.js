const mongoose = require('mongoose');

const campaignSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Campaign name is required'],
    trim: true,
    maxlength: [120, 'Campaign name cannot exceed 120 characters']
  },
  placement: {
    type: String,
    trim: true,
    maxlength: [80, 'Placement cannot exceed 80 characters']
  },
  objective: {
    type: String,
    trim: true,
    maxlength: [80, 'Objective cannot exceed 80 characters']
  },
  status: {
    type: String,
    enum: ['Active', 'Scheduled', 'Paused', 'Completed'],
    default: 'Active'
  },
  startDate: {
    type: Date
  },
  endDate: {
    type: Date
  },
  budget: {
    type: Number,
    min: [0, 'Budget cannot be negative']
  },
  owner: {
    type: String,
    trim: true,
    maxlength: [80, 'Owner cannot exceed 80 characters']
  },
  assets: {
    type: String,
    trim: true,
    maxlength: [500, 'Assets cannot exceed 500 characters']
  },
  cta: {
    type: String,
    trim: true,
    maxlength: [60, 'CTA cannot exceed 60 characters']
  },
  audience: {
    type: String,
    trim: true,
    maxlength: [120, 'Audience cannot exceed 120 characters']
  },
  region: {
    type: String,
    trim: true,
    maxlength: [80, 'Region cannot exceed 80 characters']
  },
  language: {
    type: String,
    trim: true,
    maxlength: [10, 'Language cannot exceed 10 characters']
  },
  notes: {
    type: String,
    trim: true,
    maxlength: [500, 'Notes cannot exceed 500 characters']
  }
}, {
  timestamps: true
});

campaignSchema.index({ name: 1 });
campaignSchema.index({ status: 1 });
campaignSchema.index({ startDate: 1, endDate: 1 });

campaignSchema.pre('validate', function(next) {
  if (this.startDate && this.endDate && this.startDate > this.endDate) {
    return next(new Error('Start date must be before end date.'));
  }
  next();
});

module.exports = mongoose.model('Campaign', campaignSchema);
