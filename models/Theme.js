const mongoose = require('mongoose');

const themeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Theme name is required'],
    unique: true,
    trim: true,
    maxlength: [80, 'Theme name cannot exceed 80 characters']
  },
  isDefault: {
    type: Boolean,
    default: false
  },
  status: {
    type: String,
    enum: ['Active', 'Inactive'],
    default: 'Active'
  },
  tokens: {
    type: Object
  }
}, {
  timestamps: true
});

themeSchema.index({ status: 1 });

module.exports = mongoose.model('Theme', themeSchema);
