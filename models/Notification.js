const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Notification title is required'],
    trim: true,
    maxlength: [160, 'Title cannot exceed 160 characters']
  },
  message: {
    type: String,
    required: [true, 'Notification message is required'],
    trim: true,
    maxlength: [2000, 'Message cannot exceed 2000 characters']
  },
  type: {
    type: String,
    enum: ['System', 'Match', 'Shop', 'Admin'],
    default: 'System'
  },
  audience: {
    type: String,
    default: 'All Users',
    trim: true,
    maxlength: [80, 'Audience cannot exceed 80 characters']
  },
  status: {
    type: String,
    enum: ['Active', 'Inactive'],
    default: 'Active'
  },
  trigger: {
    type: String,
    enum: ['Manual', 'JerseyCreated', 'MatchScheduled', 'MatchLive'],
    default: 'Manual'
  },
  metadata: {
    resource: { type: String, trim: true, maxlength: 80 },
    resourceId: { type: mongoose.Schema.Types.ObjectId }
  },
  publishedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

notificationSchema.index({ status: 1 });
notificationSchema.index({ type: 1 });
notificationSchema.index({ publishedAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);
