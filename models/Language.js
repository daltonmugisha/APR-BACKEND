const mongoose = require('mongoose');

const languageSchema = new mongoose.Schema({
  code: {
    type: String,
    required: [true, 'Language code is required'],
    unique: true,
    trim: true,
    maxlength: [10, 'Code cannot exceed 10 characters']
  },
  name: {
    type: String,
    required: [true, 'Language name is required'],
    trim: true,
    maxlength: [60, 'Name cannot exceed 60 characters']
  },
  isDefault: {
    type: Boolean,
    default: false
  },
  status: {
    type: String,
    enum: ['Active', 'Inactive'],
    default: 'Active'
  }
}, {
  timestamps: true
});

languageSchema.index({ status: 1 });

module.exports = mongoose.model('Language', languageSchema);
