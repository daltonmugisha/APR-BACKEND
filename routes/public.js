const express = require('express');
const mongoose = require('mongoose');
const models = require('../models');

const router = express.Router();

const PUBLIC_RESOURCES = {
  jerseys: models.Jersey,
  categories: models.ProductCategory,
  competitions: models.Competition,
  matches: models.Match,
  'match-events': models.MatchEvent,
  players: models.Player,
  staff: models.Staff,
  transfers: models.Transfer,
  trophies: models.Trophy,
  facilities: models.Facility,
  history: models.HistoryEntry,
  sponsors: models.Sponsor,
  media: models.MediaAsset,
  campaigns: models.Campaign,
  news: models.NewsArticle,
  'fan-pulse': models.FanPulseMetric,
  notifications: models.Notification,
  languages: models.Language,
  themes: models.Theme,
  'privacy-policies': models.PrivacyPolicy,
  'help-articles': models.HelpArticle,
  'contact-channels': models.ContactChannel,
  'onboarding-steps': models.OnboardingStep
};

const toPositiveInt = (value, fallback) => {
  const parsed = parseInt(value, 10);
  if (Number.isNaN(parsed) || parsed <= 0) return fallback;
  return parsed;
};

router.get('/:resource', async (req, res) => {
  try {
    const model = PUBLIC_RESOURCES[req.params.resource];
    if (!model) {
      return res.status(404).json({ success: false, message: 'Resource not found' });
    }

    const page = toPositiveInt(req.query.page, 1);
    const limit = Math.min(toPositiveInt(req.query.limit, 20), 100);
    const skip = (page - 1) * limit;
    const sortBy = req.query.sortBy || 'createdAt';
    const sortOrder = req.query.order === 'asc' ? 1 : -1;

    const query = {};
    if (req.query.status) query.status = req.query.status;
    if (req.query.type) query.type = req.query.type;
    if (req.query.category) query.category = req.query.category;
    if (req.query.match) query.match = req.query.match;
    if (req.query.competition) query.competition = req.query.competition;
    if (req.query.player) query.player = req.query.player;
    if (req.query.featured === 'true') query.isFeatured = true;

    const listQuery = model.find(query).sort({ [sortBy]: sortOrder }).skip(skip).limit(limit);
    if (req.params.resource === 'matches') {
      listQuery.populate('competition', 'name type season');
    }
    if (req.params.resource === 'transfers') {
      listQuery.populate('player', 'displayName firstName lastName position');
    }
    if (req.params.resource === 'match-events') {
      listQuery
        .populate('match', 'opponent isHome matchDate status')
        .populate('player', 'displayName firstName lastName');
    }

    const [items, total] = await Promise.all([
      listQuery,
      model.countDocuments(query)
    ]);

    return res.status(200).json({
      success: true,
      data: items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Public list error:', error);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

router.get('/:resource/:id', async (req, res) => {
  try {
    const model = PUBLIC_RESOURCES[req.params.resource];
    if (!model) {
      return res.status(404).json({ success: false, message: 'Resource not found' });
    }

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid ID' });
    }

    const itemQuery = model.findById(req.params.id);
    if (req.params.resource === 'matches') {
      itemQuery.populate('competition', 'name type season');
    }
    if (req.params.resource === 'transfers') {
      itemQuery.populate('player', 'displayName firstName lastName position');
    }
    if (req.params.resource === 'match-events') {
      itemQuery
        .populate('match', 'opponent isHome matchDate status')
        .populate('player', 'displayName firstName lastName');
    }
    const item = await itemQuery;
    if (!item) {
      return res.status(404).json({ success: false, message: 'Record not found' });
    }

    return res.status(200).json({ success: true, data: item });
  } catch (error) {
    console.error('Public get error:', error);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
