const mongoose = require('mongoose');

const onboardingStepSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: [120, 'Title cannot exceed 120 characters']
  },
  order: {
    type: Number,
    required: [true, 'Order is required'],
    min: [0, 'Order cannot be negative']
  },
  content: {
    type: String,
    trim: true,
    maxlength: [2000, 'Content cannot exceed 2000 characters']
  },
  mediaUrl: {
    type: String,
    trim: true,
    match: [/^https?:\/\//, 'Media URL must be valid']
  },
  status: {
    type: String,
    enum: ['Active', 'Inactive'],
    default: 'Active'
  }
}, {
  timestamps: true
});

onboardingStepSchema.index({ status: 1 });
onboardingStepSchema.index({ order: 1 }, { unique: true });

module.exports = mongoose.model('OnboardingStep', onboardingStepSchema);
