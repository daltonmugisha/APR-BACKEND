const mongoose = require('mongoose');

const fanPulseMetricSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Metric name is required'],
    trim: true,
    maxlength: [120, 'Metric name cannot exceed 120 characters']
  },
  type: {
    type: String,
    trim: true,
    maxlength: [60, 'Metric type cannot exceed 60 characters']
  },
  value: {
    type: String,
    required: [true, 'Metric value is required'],
    trim: true,
    maxlength: [40, 'Metric value cannot exceed 40 characters']
  },
  unit: {
    type: String,
    trim: true,
    maxlength: [20, 'Unit cannot exceed 20 characters']
  },
  trend: {
    type: String,
    enum: ['Up', 'Down', 'Flat'],
    default: 'Flat'
  },
  period: {
    type: String,
    trim: true,
    maxlength: [80, 'Period cannot exceed 80 characters']
  },
  source: {
    type: String,
    trim: true,
    maxlength: [80, 'Source cannot exceed 80 characters']
  },
  status: {
    type: String,
    enum: ['Active', 'Inactive'],
    default: 'Active'
  },
  question: {
    type: String,
    trim: true,
    maxlength: [200, 'Question cannot exceed 200 characters']
  },
  responses: [{
    type: String,
    trim: true,
    maxlength: [80, 'Response cannot exceed 80 characters']
  }],
  publishDate: {
    type: Date
  },
  expiryDate: {
    type: Date
  },
  visibility: {
    type: String,
    enum: ['Public', 'Members'],
    default: 'Public'
  }
}, {
  timestamps: true
});

fanPulseMetricSchema.index({ name: 1 });
fanPulseMetricSchema.index({ status: 1 });
fanPulseMetricSchema.index({ publishDate: -1 });

module.exports = mongoose.model('FanPulseMetric', fanPulseMetricSchema);
