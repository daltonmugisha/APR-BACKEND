const mongoose = require('mongoose');

const facilitySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Facility name is required'],
    trim: true,
    maxlength: [120, 'Facility name cannot exceed 120 characters']
  },
  type: {
    type: String,
    enum: ['Stadium', 'Training', 'Academy', 'Office'],
    required: [true, 'Facility type is required']
  },
  category: {
    type: String,
    enum: ['First Team', 'Youth', 'Women', 'Community'],
    default: 'First Team'
  },
  status: {
    type: String,
    enum: ['Active', 'Maintenance', 'Inactive'],
    default: 'Active'
  },
  location: {
    address: { type: String, trim: true, maxlength: 200 },
    district: { type: String, trim: true, maxlength: 80 },
    city: { type: String, trim: true, maxlength: 80 },
    gps: { type: String, trim: true, maxlength: 40 }
  },
  capacity: {
    type: Number,
    min: [0, 'Capacity cannot be negative']
  },
  surface: {
    type: String,
    trim: true,
    maxlength: [60, 'Surface cannot exceed 60 characters']
  },
  pitchSize: {
    type: String,
    trim: true,
    maxlength: [40, 'Pitch size cannot exceed 40 characters']
  },
  lighting: {
    type: String,
    trim: true,
    maxlength: [60, 'Lighting cannot exceed 60 characters']
  },
  manager: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Staff'
  },
  inspection: {
    lastDate: { type: Date },
    rating: { type: String, trim: true, maxlength: 10 },
    certifications: [{ type: String, trim: true, maxlength: 80 }]
  },
  notes: {
    type: String,
    trim: true,
    maxlength: [500, 'Notes cannot exceed 500 characters']
  }
}, {
  timestamps: true
});

facilitySchema.index({ name: 1 }, { unique: true });
facilitySchema.index({ type: 1 });
facilitySchema.index({ status: 1 });

module.exports = mongoose.model('Facility', facilitySchema);
