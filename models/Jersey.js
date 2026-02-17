const mongoose = require('mongoose');

const jerseySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Jersey name is required'],
    trim: true,
    maxlength: [100, 'Jersey name cannot exceed 100 characters']
  },
  type: {
    type: String,
    required: [true, 'Jersey type is required'],
    enum: ['Jersey', 'Training Kit', 'Fan Wear', 'Accessories'],
    default: 'Jersey'
  },
  year: {
    type: String,
    required: [true, 'Season year is required'],
    trim: true,
    match: [/^\d{4}\/\d{4}$/, 'Year must be in format YYYY/YYYY']
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  sizes: [{
    type: String,
    enum: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    required: true
  }],
  material: {
    type: String,
    required: [true, 'Material is required'],
    trim: true,
    maxlength: [50, 'Material cannot exceed 50 characters']
  },
  fabricType: {
    type: String,
    required: [true, 'Fabric type is required'],
    trim: true,
    maxlength: [50, 'Fabric type cannot exceed 50 characters']
  },
  fit: {
    type: String,
    required: [true, 'Fit type is required'],
    enum: ['Regular', 'Slim', 'Loose'],
    default: 'Regular'
  },
  careInstructions: {
    type: String,
    trim: true,
    maxlength: [200, 'Care instructions cannot exceed 200 characters']
  },
  origin: {
    type: String,
    required: [true, 'Origin is required'],
    trim: true,
    maxlength: [50, 'Origin cannot exceed 50 characters']
  },
  features: [{
    type: String,
    trim: true,
    maxlength: [100, 'Feature cannot exceed 100 characters']
  }],
  images: [{
    type: String,
    required: true
  }],
  primaryImage: {
    type: String,
    required: [true, 'Primary image is required']
  },
  stock: {
    type: Number,
    required: [true, 'Stock quantity is required'],
    min: [0, 'Stock cannot be negative'],
    default: 0
  },
  status: {
    type: String,
    enum: ['Active', 'Inactive', 'Low Stock', 'Out of Stock'],
    default: 'Active'
  },
  category: {
    type: String,
    enum: ['Home', 'Away', 'Third', 'Goalkeeper', 'Training'],
    default: 'Home'
  },
  tags: [{
    type: String,
    trim: true,
    maxlength: [30, 'Tag cannot exceed 30 characters']
  }],
  salesCount: {
    type: Number,
    default: 0
  },
  views: {
    type: Number,
    default: 0
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  isUrgent: {
    type: Boolean,
    default: false
  },
  specialInstructions: {
    type: String,
    trim: true,
    maxlength: [300, 'Special instructions cannot exceed 300 characters']
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for formatted price
jerseySchema.virtual('formattedPrice').get(function() {
  return `${this.price.toLocaleString()} RWF`;
});

// Virtual for stock status
jerseySchema.virtual('stockStatus').get(function() {
  if (this.stock === 0) return 'Out of Stock';
  if (this.stock <= 10) return 'Low Stock';
  return 'In Stock';
});

// Indexes
jerseySchema.index({ name: 1 });
jerseySchema.index({ type: 1 });
jerseySchema.index({ category: 1 });
jerseySchema.index({ status: 1 });
jerseySchema.index({ price: 1 });
jerseySchema.index({ stock: 1 });
jerseySchema.index({ isFeatured: 1 });
jerseySchema.index({ createdAt: -1 });

// Pre-save middleware to update status based on stock
jerseySchema.pre('save', function(next) {
  if (this.stock === 0) {
    this.status = 'Out of Stock';
  } else if (this.stock <= 10) {
    this.status = 'Low Stock';
  } else {
    this.status = 'Active';
  }
  next();
});

// Method to increment sales count
jerseySchema.methods.incrementSales = function(quantity = 1) {
  this.salesCount += quantity;
  this.stock -= quantity;
  return this.save();
};

// Method to increment views
jerseySchema.methods.incrementViews = function() {
  this.views += 1;
  return this.save();
};

module.exports = mongoose.model('Jersey', jerseySchema);
