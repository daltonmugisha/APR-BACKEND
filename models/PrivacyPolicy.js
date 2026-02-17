const mongoose = require('mongoose');

const privacyPolicySchema = new mongoose.Schema({
  version: {
    type: String,
    required: [true, 'Version is required'],
    unique: true,
    trim: true,
    maxlength: [20, 'Version cannot exceed 20 characters']
  },
  content: {
    type: String,
    required: [true, 'Content is required'],
    trim: true,
    maxlength: [20000, 'Content cannot exceed 20000 characters']
  },
  effectiveDate: {
    type: Date,
    required: [true, 'Effective date is required']
  },
  status: {
    type: String,
    enum: ['Active', 'Archived'],
    default: 'Active'
  }
}, {
  timestamps: true
});

privacyPolicySchema.index({ status: 1 });
privacyPolicySchema.index({ effectiveDate: -1 });

module.exports = mongoose.model('PrivacyPolicy', privacyPolicySchema);
