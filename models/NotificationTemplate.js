const mongoose = require('mongoose');

const notificationTemplateSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Template name is required'],
    unique: true,
    trim: true,
    maxlength: [120, 'Template name cannot exceed 120 characters']
  },
  channel: {
    type: String,
    enum: ['Push', 'Email', 'SMS'],
    required: [true, 'Channel is required']
  },
  title: {
    type: String,
    trim: true,
    maxlength: [160, 'Title cannot exceed 160 characters']
  },
  body: {
    type: String,
    trim: true,
    maxlength: [2000, 'Body cannot exceed 2000 characters']
  },
  variables: [{
    type: String,
    trim: true,
    maxlength: [40, 'Variable cannot exceed 40 characters']
  }],
  status: {
    type: String,
    enum: ['Active', 'Inactive'],
    default: 'Active'
  }
}, {
  timestamps: true
});

notificationTemplateSchema.index({ channel: 1 });
notificationTemplateSchema.index({ status: 1 });

module.exports = mongoose.model('NotificationTemplate', notificationTemplateSchema);
