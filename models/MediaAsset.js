const mongoose = require('mongoose');

const mediaAssetSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: [120, 'Title cannot exceed 120 characters']
  },
  type: {
    type: String,
    enum: ['Image', 'Video'],
    required: [true, 'Media type is required']
  },
  category: {
    type: String,
    trim: true,
    maxlength: [80, 'Category cannot exceed 80 characters']
  },
  url: {
    type: String,
    required: [true, 'URL is required'],
    trim: true,
    match: [/^https?:\/\//, 'URL must be valid']
  },
  thumbnailUrl: {
    type: String,
    trim: true,
    match: [/^https?:\/\//, 'Thumbnail URL must be valid']
  },
  credit: {
    type: String,
    trim: true,
    maxlength: [120, 'Credit cannot exceed 120 characters']
  },
  tags: [{
    type: String,
    trim: true,
    maxlength: [40, 'Tag cannot exceed 40 characters']
  }],
  relatedMatch: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Match'
  },
  relatedPlayer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Player'
  },
  status: {
    type: String,
    enum: ['Active', 'Archived'],
    default: 'Active'
  },
  publishDate: {
    type: Date
  },
  visibility: {
    type: String,
    enum: ['Public', 'Private'],
    default: 'Public'
  },
  featured: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

mediaAssetSchema.index({ type: 1 });
mediaAssetSchema.index({ category: 1 });
mediaAssetSchema.index({ status: 1 });
mediaAssetSchema.index({ publishDate: -1 });
mediaAssetSchema.index({ url: 1 }, { unique: true });

module.exports = mongoose.model('MediaAsset', mediaAssetSchema);
