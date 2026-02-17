const mongoose = require('mongoose');

const playerSchema = new mongoose.Schema({
  firstName: {
    type: String,
    required: [true, 'First name is required'],
    trim: true,
    maxlength: [60, 'First name cannot exceed 60 characters']
  },
  lastName: {
    type: String,
    required: [true, 'Last name is required'],
    trim: true,
    maxlength: [60, 'Last name cannot exceed 60 characters']
  },
  displayName: {
    type: String,
    trim: true,
    maxlength: [120, 'Display name cannot exceed 120 characters']
  },
  squadNumber: {
    type: Number,
    min: [1, 'Squad number must be at least 1'],
    max: [99, 'Squad number cannot exceed 99']
  },
  position: {
    type: String,
    enum: ['Goalkeeper', 'Defender', 'Midfielder', 'Forward'],
    required: [true, 'Position is required']
  },
  nationality: {
    type: String,
    trim: true,
    maxlength: [60, 'Nationality cannot exceed 60 characters']
  },
  dateOfBirth: {
    type: Date
  },
  heightCm: {
    type: Number,
    min: [0, 'Height cannot be negative']
  },
  weightKg: {
    type: Number,
    min: [0, 'Weight cannot be negative']
  },
  footed: {
    type: String,
    enum: ['Right', 'Left', 'Both']
  },
  contract: {
    start: { type: Date },
    end: { type: Date },
    salary: { type: Number, min: 0 }
  },
  status: {
    type: String,
    enum: ['Active', 'Injured', 'Suspended', 'Loaned', 'Inactive'],
    default: 'Active'
  },
  teamLevel: {
    type: String,
    enum: ['Senior', 'U21', 'U17'],
    default: 'Senior'
  },
  bio: {
    type: String,
    trim: true,
    maxlength: [1000, 'Bio cannot exceed 1000 characters']
  },
  photoUrl: {
    type: String,
    trim: true,
    match: [/^https?:\/\//, 'Photo URL must be valid']
  },
  social: {
    instagram: { type: String, trim: true },
    twitter: { type: String, trim: true },
    facebook: { type: String, trim: true }
  }
}, {
  timestamps: true
});

playerSchema.index({ lastName: 1 });
playerSchema.index({ position: 1 });
playerSchema.index({ status: 1 });
playerSchema.index({ squadNumber: 1 }, { unique: true, sparse: true });
playerSchema.index({ displayName: 1, dateOfBirth: 1 }, { unique: true, sparse: true });

playerSchema.pre('save', function(next) {
  if (!this.displayName) {
    this.displayName = `${this.firstName} ${this.lastName}`.trim();
  } else {
    this.displayName = this.displayName.trim();
  }
  next();
});

module.exports = mongoose.model('Player', playerSchema);
