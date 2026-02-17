const mongoose = require('mongoose');

const helpArticleSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: [160, 'Title cannot exceed 160 characters']
  },
  category: {
    type: String,
    trim: true,
    maxlength: [80, 'Category cannot exceed 80 characters']
  },
  content: {
    type: String,
    trim: true,
    maxlength: [15000, 'Content cannot exceed 15000 characters']
  },
  status: {
    type: String,
    enum: ['Draft', 'Published'],
    default: 'Draft'
  },
  order: {
    type: Number,
    default: 0,
    min: [0, 'Order cannot be negative']
  }
}, {
  timestamps: true
});

helpArticleSchema.index({ category: 1 });
helpArticleSchema.index({ status: 1 });
helpArticleSchema.index({ order: 1 });

module.exports = mongoose.model('HelpArticle', helpArticleSchema);
