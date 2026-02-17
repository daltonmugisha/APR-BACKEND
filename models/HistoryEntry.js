const mongoose = require('mongoose');

const historyEntrySchema = new mongoose.Schema({
  year: {
    type: Number,
    required: [true, 'Year is required'],
    min: [1900, 'Year is invalid']
  },
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: [120, 'Title cannot exceed 120 characters']
  },
  category: {
    type: String,
    enum: ['Milestone', 'Trophy', 'Event', 'Record'],
    required: [true, 'Category is required']
  },
  status: {
    type: String,
    enum: ['Draft', 'Published'],
    default: 'Published'
  },
  summary: {
    type: String,
    trim: true,
    maxlength: [1000, 'Summary cannot exceed 1000 characters']
  },
  competition: {
    type: String,
    trim: true,
    maxlength: [120, 'Competition cannot exceed 120 characters']
  },
  result: {
    type: String,
    trim: true,
    maxlength: [80, 'Result cannot exceed 80 characters']
  },
  keyPeople: [{
    type: String,
    trim: true,
    maxlength: [80, 'Key person cannot exceed 80 characters']
  }],
  media: {
    imageUrl: {
      type: String,
      trim: true,
      match: [/^https?:\/\//, 'Image URL must be valid']
    },
    videoUrl: {
      type: String,
      trim: true,
      match: [/^https?:\/\//, 'Video URL must be valid']
    }
  },
  sourceLink: {
    type: String,
    trim: true,
    match: [/^https?:\/\//, 'Source link must be valid']
  },
  publishDate: {
    type: Date
  },
  visibility: {
    type: String,
    enum: ['Public', 'Private'],
    default: 'Public'
  }
}, {
  timestamps: true
});

historyEntrySchema.index({ year: -1 });
historyEntrySchema.index({ category: 1 });
historyEntrySchema.index({ status: 1 });
historyEntrySchema.index({ year: 1, title: 1 }, { unique: true, sparse: true });

module.exports = mongoose.model('HistoryEntry', historyEntrySchema);
