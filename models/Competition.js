const mongoose = require('mongoose');

const competitionSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Competition name is required'],
    trim: true,
    maxlength: [120, 'Competition name cannot exceed 120 characters']
  },
  type: {
    type: String,
    enum: ['League', 'Cup', 'International', 'Friendly'],
    required: [true, 'Competition type is required']
  },
  season: {
    type: String,
    required: [true, 'Season is required'],
    trim: true,
    maxlength: [20, 'Season cannot exceed 20 characters'],
    match: [/^\d{4}\/\d{2}$/, 'Season must be in format YYYY/YY']
  },
  region: {
    type: String,
    trim: true,
    maxlength: [60, 'Region cannot exceed 60 characters']
  },
  status: {
    type: String,
    enum: ['Active', 'Completed', 'Planned'],
    default: 'Active'
  },
  teamsCount: {
    type: Number,
    min: [0, 'Teams count cannot be negative']
  },
  startDate: {
    type: Date
  },
  endDate: {
    type: Date
  },
  notes: {
    type: String,
    trim: true,
    maxlength: [500, 'Notes cannot exceed 500 characters']
  }
}, {
  timestamps: true
});

competitionSchema.index({ name: 1 });
competitionSchema.index({ season: 1 });
competitionSchema.index({ type: 1 });
competitionSchema.index({ status: 1 });
competitionSchema.index({ name: 1, season: 1 }, { unique: true });

competitionSchema.pre('validate', function(next) {
  if (this.startDate && this.endDate && this.startDate > this.endDate) {
    return next(new Error('Start date must be before end date.'));
  }
  next();
});

module.exports = mongoose.model('Competition', competitionSchema);
