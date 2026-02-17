const mongoose = require('mongoose');

const appSettingSchema = new mongoose.Schema({
  key: {
    type: String,
    required: [true, 'Setting key is required'],
    unique: true,
    trim: true,
    maxlength: [80, 'Key cannot exceed 80 characters']
  },
  value: {
    type: String,
    required: [true, 'Setting value is required'],
    trim: true,
    maxlength: [1000, 'Value cannot exceed 1000 characters']
  },
  category: {
    type: String,
    trim: true,
    maxlength: [60, 'Category cannot exceed 60 characters']
  },
  valueType: {
    type: String,
    enum: ['string', 'number', 'boolean', 'json'],
    default: 'string'
  },
  isPublic: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

appSettingSchema.index({ category: 1 });
appSettingSchema.index({ isPublic: 1 });

module.exports = mongoose.model('AppSetting', appSettingSchema);
