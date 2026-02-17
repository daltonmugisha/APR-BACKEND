const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

const matchSchema = new mongoose.Schema({
  competition: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Competition',
    required: [true, 'Competition is required']
  },
  season: {
    type: String,
    trim: true,
    maxlength: [20, 'Season cannot exceed 20 characters'],
    match: [/^\d{4}\/\d{2}$/, 'Season must be in format YYYY/YY']
  },
  matchDate: {
    type: Date,
    required: [true, 'Match date is required']
  },
  venue: {
    name: {
      type: String,
      trim: true,
      maxlength: [120, 'Venue name cannot exceed 120 characters']
    },
    city: {
      type: String,
      trim: true,
      maxlength: [60, 'City cannot exceed 60 characters']
    }
  },
  opponent: {
    type: String,
    required: [true, 'Opponent is required'],
    trim: true,
    maxlength: [80, 'Opponent cannot exceed 80 characters']
  },
  homeTeam: {
    type: String,
    trim: true,
    maxlength: [80, 'Home team cannot exceed 80 characters'],
    default: 'APR FC'
  },
  homeLogo: {
    type: String,
    trim: true
  },
  opponentLogo: {
    type: String,
    trim: true
  },
  isHome: {
    type: Boolean,
    default: true
  },
  status: {
    type: String,
    enum: ['Scheduled', 'Live', 'Completed', 'Postponed', 'Cancelled'],
    default: 'Scheduled'
  },
  score: {
    home: { type: Number, min: 0, default: 0 },
    away: { type: Number, min: 0, default: 0 }
  },
  liveStats: {
    possession: {
      home: { type: Number, min: 0, max: 100, default: 0 },
      away: { type: Number, min: 0, max: 100, default: 0 }
    },
    shots: {
      home: { type: Number, min: 0, default: 0 },
      away: { type: Number, min: 0, default: 0 }
    },
    shotsOnTarget: {
      home: { type: Number, min: 0, default: 0 },
      away: { type: Number, min: 0, default: 0 }
    },
    corners: {
      home: { type: Number, min: 0, default: 0 },
      away: { type: Number, min: 0, default: 0 }
    }
  },
  lineups: {
    homeFormation: { type: String, trim: true, maxlength: 20 },
    awayFormation: { type: String, trim: true, maxlength: 20 },
    homeStartingXI: [{ type: String, trim: true, maxlength: 80 }],
    awayStartingXI: [{ type: String, trim: true, maxlength: 80 }],
    homeSubstitutes: [{ type: String, trim: true, maxlength: 80 }],
    awaySubstitutes: [{ type: String, trim: true, maxlength: 80 }]
  },
  attendance: {
    type: Number,
    min: [0, 'Attendance cannot be negative']
  },
  broadcast: {
    type: String,
    trim: true,
    maxlength: [80, 'Broadcast cannot exceed 80 characters']
  },
  notes: {
    type: String,
    trim: true,
    maxlength: [500, 'Notes cannot exceed 500 characters']
  },
  liveStartedAt: {
    type: Date
  },
  completedAt: {
    type: Date
  }
}, {
  timestamps: true
});

matchSchema.index({ matchDate: 1 });
matchSchema.index({ status: 1 });
matchSchema.index({ opponent: 1 });
matchSchema.index({ competition: 1 });
matchSchema.index({ competition: 1, matchDate: 1, opponent: 1, isHome: 1 }, { unique: true, sparse: true });

const TEAM_LOGO_ALIASES = {
  'APR FC': 'APR FC.png',
  'Rayon Sports': 'rayon sport.png',
  'Police FC': 'POLICE.png',
  'AS Kigali': 'AS KIGALI.png',
  'Mukura FC': 'MUKURA FC.png',
  'Kiyovu Sport': 'KIYOVU SPORT.png',
  'Kiyovu SC': 'KIYOVU SPORT.png',
  'Etincelles FC': 'ENTICELLES FC.png',
  'Musanze FC': 'MUSANZE FC.png',
  'Marine FC': 'MARINE FC.png',
  'Gasogi United': 'GASOGI UNITED.png',
  'Bugesera FC': 'BUGESERA.png',
  'Rutsiro FC': 'RUTSIRO FC.png',
  'Amagaju FC': 'AMAGAJU FC.png',
  'AS Muhanga': 'AS MUHANGA.png',
  'Gicumbi FC': 'GICUMBI FC.png'
};

const resolveTeamLogoPath = (teamName) => {
  if (!teamName) return '';
  const filename = TEAM_LOGO_ALIASES[teamName] || `${teamName}.png`;
  const diskPath = path.join(process.cwd(), 'uploads', 'team-logos', filename);
  if (fs.existsSync(diskPath)) return `/uploads/team-logos/${filename}`;
  return '';
};

matchSchema.pre('validate', function(next) {
  if (!this.homeLogo) {
    this.homeLogo = resolveTeamLogoPath(this.homeTeam || 'APR FC');
  }
  if (!this.opponentLogo) {
    this.opponentLogo = resolveTeamLogoPath(this.opponent);
  }
  next();
});

module.exports = mongoose.model('Match', matchSchema);
