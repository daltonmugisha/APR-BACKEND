const mongoose = require('mongoose');

const contactChannelSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['Email', 'Phone', 'WhatsApp', 'Office'],
    required: [true, 'Type is required']
  },
  value: {
    type: String,
    required: [true, 'Value is required'],
    trim: true,
    maxlength: [200, 'Value cannot exceed 200 characters']
  },
  hours: {
    type: String,
    trim: true,
    maxlength: [120, 'Hours cannot exceed 120 characters']
  },
  status: {
    type: String,
    enum: ['Active', 'Inactive'],
    default: 'Active'
  }
}, {
  timestamps: true
});

contactChannelSchema.index({ type: 1 });
contactChannelSchema.index({ status: 1 });
contactChannelSchema.index({ type: 1, value: 1 }, { unique: true });

module.exports = mongoose.model('ContactChannel', contactChannelSchema);
