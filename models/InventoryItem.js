const mongoose = require('mongoose');

const CURRENCIES = ['RWF', 'USD', 'EUR'];

const inventoryItemSchema = new mongoose.Schema({
  sku: {
    type: String,
    required: [true, 'SKU is required'],
    unique: true,
    trim: true,
    maxlength: [40, 'SKU cannot exceed 40 characters']
  },
  jersey: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Jersey',
    required: [true, 'Jersey reference is required']
  },
  size: {
    type: String,
    enum: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    required: [true, 'Size is required']
  },
  stock: {
    type: Number,
    required: [true, 'Stock quantity is required'],
    min: [0, 'Stock cannot be negative']
  },
  reserved: {
    type: Number,
    default: 0,
    min: [0, 'Reserved quantity cannot be negative']
  },
  reorderLevel: {
    type: Number,
    default: 10,
    min: [0, 'Reorder level cannot be negative']
  },
  warehouse: {
    type: String,
    trim: true,
    maxlength: [80, 'Warehouse cannot exceed 80 characters']
  },
  aisle: {
    type: String,
    trim: true,
    maxlength: [40, 'Aisle cannot exceed 40 characters']
  },
  costPrice: {
    type: Number,
    min: [0, 'Cost price cannot be negative']
  },
  salePrice: {
    type: Number,
    min: [0, 'Sale price cannot be negative']
  },
  currency: {
    type: String,
    default: 'RWF',
    enum: CURRENCIES,
    maxlength: [5, 'Currency cannot exceed 5 characters']
  },
  supplier: {
    name: {
      type: String,
      trim: true,
      maxlength: [80, 'Supplier name cannot exceed 80 characters']
    },
    contactEmail: {
      type: String,
      trim: true,
      lowercase: true,
      match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
    },
    contactPhone: {
      type: String,
      trim: true,
      match: [/^\+?\d{10,15}$/, 'Please enter a valid phone number']
    }
  },
  status: {
    type: String,
    enum: ['Active', 'Low Stock', 'Out of Stock', 'Inactive'],
    default: 'Active'
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

inventoryItemSchema.index({ jersey: 1 });
inventoryItemSchema.index({ status: 1 });
inventoryItemSchema.index({ stock: 1 });

inventoryItemSchema.pre('save', function(next) {
  if (this.stock === 0) {
    this.status = 'Out of Stock';
  } else if (this.stock <= this.reorderLevel) {
    this.status = 'Low Stock';
  } else {
    this.status = 'Active';
  }
  next();
});

inventoryItemSchema.pre('validate', function(next) {
  if (this.reserved > this.stock) {
    return next(new Error('Reserved quantity cannot exceed stock.'));
  }
  next();
});

module.exports = mongoose.model('InventoryItem', inventoryItemSchema);
