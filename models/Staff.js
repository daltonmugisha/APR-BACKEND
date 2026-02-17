const mongoose = require('mongoose');

const staffSchema = new mongoose.Schema({
  fullName: {
    type: String,
    required: [true, 'Full name is required'],
    trim: true,
    maxlength: [120, 'Full name cannot exceed 120 characters']
  },
  roleTitle: {
    type: String,
    required: [true, 'Role title is required'],
    trim: true,
    maxlength: [100, 'Role title cannot exceed 100 characters']
  },
  department: {
    type: String,
    enum: ['Coaching', 'Medical', 'Operations', 'Media', 'Security', 'Management'],
    required: [true, 'Department is required']
  },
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
  },
  credentials: [{
    type: String,
    trim: true,
    maxlength: [120, 'Credential cannot exceed 120 characters']
  }],
  startDate: {
    type: Date
  },
  status: {
    type: String,
    enum: ['Active', 'Inactive'],
    default: 'Active'
  },
  photoUrl: {
    type: String,
    trim: true,
    match: [/^https?:\/\//, 'Photo URL must be valid']
  }
}, {
  timestamps: true
});

staffSchema.index({ fullName: 1 });
staffSchema.index({ department: 1 });
staffSchema.index({ status: 1 });
staffSchema.index({ email: 1 }, { unique: true, sparse: true });
staffSchema.index({ phone: 1 }, { unique: true, sparse: true });

module.exports = mongoose.model('Staff', staffSchema);
