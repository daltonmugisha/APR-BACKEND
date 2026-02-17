const mongoose = require('mongoose');

const matchEventSchema = new mongoose.Schema({
  match: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Match',
    required: [true, 'Match reference is required']
  },
  minute: {
    type: Number,
    min: [0, 'Minute cannot be negative']
  },
  type: {
    type: String,
    enum: ['Goal', 'Yellow', 'Red', 'Substitution', 'Injury', 'VAR', 'Penalty', 'Other'],
    required: [true, 'Event type is required']
  },
  team: {
    type: String,
    enum: ['Home', 'Away'],
    required: [true, 'Team side is required']
  },
  player: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Player'
  },
  description: {
    type: String,
    trim: true,
    maxlength: [300, 'Description cannot exceed 300 characters']
  }
}, {
  timestamps: true
});

matchEventSchema.index({ match: 1, minute: 1 });
matchEventSchema.index({ type: 1 });

module.exports = mongoose.model('MatchEvent', matchEventSchema);
