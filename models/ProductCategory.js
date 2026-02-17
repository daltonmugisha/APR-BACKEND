const mongoose = require('mongoose');

const productCategorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Category name is required'],
    unique: true,
    trim: true,
    maxlength: [80, 'Category name cannot exceed 80 characters']
  },
  slug: {
    type: String,
    required: [true, 'Category slug is required'],
    unique: true,
    lowercase: true,
    trim: true,
    maxlength: [80, 'Category slug cannot exceed 80 characters'],
    match: [/^[a-z0-9-]+$/, 'Slug must be lowercase and use hyphens only']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  icon: {
    type: String,
    trim: true,
    maxlength: [40, 'Icon name cannot exceed 40 characters']
  },
  imageUrl: {
    type: String,
    trim: true,
    match: [/^https?:\/\//, 'Image URL must be valid']
  },
  parent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ProductCategory'
  },
  displayOrder: {
    type: Number,
    default: 0,
    min: [0, 'Display order must be positive']
  },
  visibility: {
    type: String,
    enum: ['Public', 'Private'],
    default: 'Public'
  },
  status: {
    type: String,
    enum: ['Active', 'Inactive'],
    default: 'Active'
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

productCategorySchema.index({ status: 1 });
productCategorySchema.index({ visibility: 1 });

module.exports = mongoose.model('ProductCategory', productCategorySchema);
