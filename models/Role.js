const mongoose = require('mongoose');

const roleSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Role name is required'],
    unique: true,
    trim: true,
    maxlength: [50, 'Role name cannot exceed 50 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [300, 'Description cannot exceed 300 characters']
  },
  permissions: [{
    type: String,
    trim: true,
    maxlength: [80, 'Permission cannot exceed 80 characters']
  }],
  scope: {
    level: {
      type: String,
      enum: ['system', 'global', 'department', 'limited'],
      default: 'limited'
    },
    resources: [{
      type: String,
      trim: true,
      maxlength: [60, 'Resource cannot exceed 60 characters']
    }]
  },
  isSystem: {
    type: Boolean,
    default: false
  },
  status: {
    type: String,
    enum: ['Active', 'Inactive'],
    default: 'Active'
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

roleSchema.index({ status: 1 });
roleSchema.index({ isSystem: 1 });

module.exports = mongoose.model('Role', roleSchema);
