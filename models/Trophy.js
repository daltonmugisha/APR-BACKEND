const mongoose = require('mongoose');

const trophySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Trophy name is required'],
    trim: true,
    maxlength: [120, 'Trophy name cannot exceed 120 characters']
  },
  competition: {
    type: String,
    trim: true,
    maxlength: [120, 'Competition name cannot exceed 120 characters']
  },
  season: {
    type: String,
    trim: true,
    maxlength: [20, 'Season cannot exceed 20 characters']
  },
  category: {
    type: String,
    enum: ['League', 'Cup', 'International', 'Friendly'],
    required: [true, 'Category is required']
  },
  year: {
    type: Number,
    min: [1900, 'Year is invalid']
  },
  awardedAt: {
    type: Date
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  imageUrl: {
    type: String,
    trim: true,
    match: [/^https?:\/\//, 'Image URL must be valid']
  }
}, {
  timestamps: true
});

trophySchema.index({ name: 1 });
trophySchema.index({ category: 1 });
trophySchema.index({ year: -1 });
trophySchema.index({ name: 1, season: 1, category: 1 }, { unique: true, sparse: true });

module.exports = mongoose.model('Trophy', trophySchema);
