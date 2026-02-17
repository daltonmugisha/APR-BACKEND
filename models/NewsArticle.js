const mongoose = require('mongoose');

const newsArticleSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: [160, 'Title cannot exceed 160 characters']
  },
  category: {
    type: String,
    trim: true,
    maxlength: [60, 'Category cannot exceed 60 characters']
  },
  author: {
    type: String,
    trim: true,
    maxlength: [80, 'Author cannot exceed 80 characters']
  },
  status: {
    type: String,
    enum: ['Draft', 'Published', 'Scheduled'],
    default: 'Draft'
  },
  summary: {
    type: String,
    trim: true,
    maxlength: [500, 'Summary cannot exceed 500 characters']
  },
  body: {
    type: String,
    trim: true,
    maxlength: [5000, 'Body cannot exceed 5000 characters']
  },
  heroImage: {
    type: String,
    trim: true,
    match: [/^https?:\/\//, 'Hero image URL must be valid']
  },
  tags: [{
    type: String,
    trim: true,
    maxlength: [40, 'Tag cannot exceed 40 characters']
  }],
  publishDate: {
    type: Date
  },
  sourceLink: {
    type: String,
    trim: true,
    match: [/^https?:\/\//, 'Source link must be valid']
  },
  featured: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

newsArticleSchema.index({ title: 1 });
newsArticleSchema.index({ status: 1 });
newsArticleSchema.index({ publishDate: -1 });

module.exports = mongoose.model('NewsArticle', newsArticleSchema);
