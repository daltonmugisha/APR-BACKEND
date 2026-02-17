const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  orderNumber: {
    type: String,
    unique: true,
    trim: true
  },
  customer: {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: function() {
        return this.customer?.type !== 'guest';
      }
    },
    name: {
      type: String,
      required: [true, 'Customer name is required'],
      trim: true
    },
    email: {
      type: String,
      required: [true, 'Customer email is required'],
      trim: true
    },
    phone: {
      type: String,
      required: [true, 'Customer phone is required'],
      trim: true
    },
    type: {
      type: String,
      enum: ['registered', 'guest'],
      default: 'registered'
    }
  },
  items: [{
    jersey: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Jersey',
      required: [true, 'Jersey ID is required']
    },
    name: {
      type: String,
      required: [true, 'Jersey name is required'],
      trim: true
    },
    size: {
      type: String,
      required: [true, 'Size is required'],
      enum: ['XS', 'S', 'M', 'L', 'XL', 'XXL']
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [1, 'Quantity must be at least 1']
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative']
    },
    material: {
      type: String,
      required: [true, 'Material is required'],
      trim: true
    },
    subtotal: {
      type: Number,
      default: 0
    }
  }],
  totalAmount: {
    type: Number,
    default: 0,
    min: [0, 'Total amount cannot be negative']
  },
  payment: {
    method: {
      type: String,
      enum: ['MTN', 'Airtel', 'Card', 'BankTransfer', 'Cash'],
      required: [true, 'Payment method is required'],
      default: 'MTN'
    },
    status: {
      type: String,
      enum: ['Pending', 'Paid', 'Failed', 'Refunded'],
      default: 'Pending'
    },
    transactionId: {
      type: String,
      trim: true
    },
    paidAt: {
      type: Date
    }
  },
  delivery: {
    address: {
      province: {
        type: String,
        required: [true, 'Province is required'],
        trim: true
      },
      district: {
        type: String,
        required: [true, 'District is required'],
        trim: true
      },
      fullAddress: {
        type: String,
        required: [true, 'Full address is required'],
        trim: true,
        maxlength: [200, 'Address cannot exceed 200 characters']
      }
    },
    method: {
      type: String,
      enum: ['Pickup', 'Delivery'],
      default: 'Delivery'
    },
    status: {
      type: String,
      enum: ['Pending', 'Processing', 'Shipped', 'Delivered', 'Failed'],
      default: 'Pending'
    },
    estimatedDelivery: {
      type: Date
    },
    deliveredAt: {
      type: Date
    },
    trackingNumber: {
      type: String,
      trim: true
    }
  },
  status: {
    type: String,
    enum: ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled', 'Refunded'],
    default: 'Pending'
  },
  isUrgent: {
    type: Boolean,
    default: false
  },
  specialInstructions: {
    type: String,
    trim: true,
    maxlength: [500, 'Special instructions cannot exceed 500 characters']
  },
  notes: {
    type: String,
    trim: true,
    maxlength: [500, 'Notes cannot exceed 500 characters']
  },
  smsSent: {
    type: Boolean,
    default: false
  },
  smsSentAt: {
    type: Date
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

// Virtual for formatted total amount
orderSchema.virtual('formattedTotal').get(function() {
  return `${this.totalAmount.toLocaleString()} RWF`;
});

// Virtual for combined location
orderSchema.virtual('combinedLocation').get(function() {
  return `${this.delivery.address.province}, ${this.delivery.address.district}`;
});

// Virtual for order status color
orderSchema.virtual('statusColor').get(function() {
  const colors = {
    'Pending': 'yellow',
    'Confirmed': 'blue',
    'Processing': 'purple',
    'Shipped': 'indigo',
    'Delivered': 'green',
    'Cancelled': 'red',
    'Refunded': 'gray'
  };
  return colors[this.status] || 'gray';
});

// Indexes
orderSchema.index({ 'customer.userId': 1 });
orderSchema.index({ status: 1 });
orderSchema.index({ 'payment.status': 1 });
orderSchema.index({ 'delivery.status': 1 });
orderSchema.index({ createdAt: -1 });
orderSchema.index({ totalAmount: 1 });

// Pre-save middleware to generate order number
orderSchema.pre('save', async function(next) {
  if (this.isNew && !this.orderNumber) {
    const count = await this.constructor.countDocuments();
    this.orderNumber = `APR-${new Date().getFullYear()}-${String(count + 1).padStart(3, '0')}`;
  }
  next();
});

// Pre-save middleware to calculate total amount
orderSchema.pre('save', function(next) {
  if (this.isModified('items')) {
    this.totalAmount = this.items.reduce((total, item) => {
      return total + (item.quantity * item.price);
    }, 0);
    
    // Update item subtotals
    this.items.forEach(item => {
      item.subtotal = item.quantity * item.price;
    });
  }
  next();
});

// Method to update order status
orderSchema.methods.updateStatus = function(newStatus, notes = '') {
  this.status = newStatus;
  if (notes) this.notes = notes;
  
  // Update timestamps based on status
  if (newStatus === 'Delivered') {
    this.delivery.deliveredAt = new Date();
    this.delivery.status = 'Delivered';
  }
  
  return this.save();
};

// Method to mark SMS as sent
orderSchema.methods.markSMSSent = function() {
  this.smsSent = true;
  this.smsSentAt = new Date();
  return this.save();
};

module.exports = mongoose.model('Order', orderSchema);
