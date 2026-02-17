const express = require('express');
const mongoose = require('mongoose');
const models = require('../models');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

const RESOURCES = {
  users: { model: models.User, blockedFields: ['security'] },
  roles: { model: models.Role },
  jerseys: { model: models.Jersey },
  categories: { model: models.ProductCategory },
  inventory: { model: models.InventoryItem },
  coupons: { model: models.Coupon },
  orders: { model: models.Order },
  'payment-providers': { model: models.PaymentProvider },
  'payment-transactions': { model: models.PaymentTransaction },
  competitions: { model: models.Competition },
  matches: { model: models.Match },
  'match-events': { model: models.MatchEvent },
  players: { model: models.Player },
  staff: { model: models.Staff },
  transfers: { model: models.Transfer },
  trophies: { model: models.Trophy },
  facilities: { model: models.Facility },
  history: { model: models.HistoryEntry },
  sponsors: { model: models.Sponsor },
  media: { model: models.MediaAsset },
  campaigns: { model: models.Campaign },
  news: { model: models.NewsArticle },
  'fan-pulse': { model: models.FanPulseMetric },
  notifications: { model: models.Notification },
  settings: { model: models.AppSetting },
  'notification-templates': { model: models.NotificationTemplate },
  languages: { model: models.Language },
  themes: { model: models.Theme },
  'privacy-policies': { model: models.PrivacyPolicy },
  'help-articles': { model: models.HelpArticle },
  'contact-channels': { model: models.ContactChannel },
  'onboarding-steps': { model: models.OnboardingStep }
};

const getResource = (resource) => RESOURCES[resource];

const toPositiveInt = (value, fallback) => {
  const parsed = parseInt(value, 10);
  if (Number.isNaN(parsed) || parsed <= 0) return fallback;
  return parsed;
};

const buildStringSearchFields = (model) => {
  const searchable = [];
  const paths = model.schema.paths || {};
  for (const [path, schemaType] of Object.entries(paths)) {
    if (path.startsWith('_')) continue;
    if (path.includes('password') || path.includes('security')) continue;
    if (schemaType.instance === 'String') searchable.push(path);
  }
  return searchable.slice(0, 12);
};

const buildQuery = (model, reqQuery) => {
  const query = {};
  const { q, status, from, to } = reqQuery;

  if (status) query.status = status;

  if (from || to) {
    query.createdAt = {};
    if (from) query.createdAt.$gte = new Date(from);
    if (to) query.createdAt.$lte = new Date(to);
  }

  if (q) {
    const fields = buildStringSearchFields(model);
    if (fields.length) {
      query.$or = fields.map((field) => ({
        [field]: { $regex: q, $options: 'i' }
      }));
    }
  }

  return query;
};

const sanitizePayload = (payload, blockedFields = []) => {
  const sanitized = { ...payload };
  blockedFields.forEach((key) => {
    if (Object.prototype.hasOwnProperty.call(sanitized, key)) {
      delete sanitized[key];
    }
  });
  return sanitized;
};

const createSystemNotification = async ({ title, message, type, trigger, resource, resourceId }) => {
  try {
    await models.Notification.create({
      title,
      message,
      type,
      trigger,
      audience: 'All Users',
      status: 'Active',
      metadata: {
        resource,
        resourceId
      }
    });
  } catch (error) {
    console.error('Notification create error:', error.message);
  }
};

router.use(auth, authorize('superadmin'));

router.post('/matches/:id/start', async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid ID' });
    }

    const match = await models.Match.findById(req.params.id);
    if (!match) {
      return res.status(404).json({ success: false, message: 'Match not found' });
    }

    if (match.status === 'Completed' || match.status === 'Cancelled') {
      return res.status(400).json({ success: false, message: `Cannot start a ${match.status} match` });
    }

    match.status = 'Live';
    if (!match.liveStartedAt) match.liveStartedAt = new Date();
    await match.save();
    await createSystemNotification({
      title: 'Match Is Live',
      message: `APR FC vs ${match.opponent || 'Opponent'} is now live.`,
      type: 'Match',
      trigger: 'MatchLive',
      resource: 'matches',
      resourceId: match._id
    });

    return res.status(200).json({ success: true, data: match, message: 'Match started successfully' });
  } catch (error) {
    console.error('Admin start match error:', error);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

router.post('/matches/:id/finish', async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid ID' });
    }

    const match = await models.Match.findById(req.params.id);
    if (!match) {
      return res.status(404).json({ success: false, message: 'Match not found' });
    }

    if (match.status !== 'Live') {
      return res.status(400).json({ success: false, message: 'Only live matches can be finished' });
    }

    match.status = 'Completed';
    match.completedAt = new Date();
    await match.save();

    return res.status(200).json({ success: true, data: match, message: 'Match finished successfully' });
  } catch (error) {
    console.error('Admin finish match error:', error);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

router.get('/:resource', async (req, res) => {
  try {
    const resource = getResource(req.params.resource);
    if (!resource) {
      return res.status(404).json({ success: false, message: 'Resource not found' });
    }

    const page = toPositiveInt(req.query.page, 1);
    const limit = Math.min(toPositiveInt(req.query.limit, 20), 100);
    const skip = (page - 1) * limit;
    const sortBy = req.query.sortBy || 'createdAt';
    const sortOrder = req.query.order === 'asc' ? 1 : -1;

    const query = buildQuery(resource.model, req.query);
    const listQuery = resource.model
      .find(query)
      .sort({ [sortBy]: sortOrder })
      .skip(skip)
      .limit(limit);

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
      resource.model.countDocuments(query)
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
    console.error('Admin list error:', error);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

router.get('/:resource/:id', async (req, res) => {
  try {
    const resource = getResource(req.params.resource);
    if (!resource) {
      return res.status(404).json({ success: false, message: 'Resource not found' });
    }

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid ID' });
    }

    const itemQuery = resource.model.findById(req.params.id);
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
    console.error('Admin get error:', error);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

router.post('/:resource', async (req, res) => {
  try {
    const resource = getResource(req.params.resource);
    if (!resource) {
      return res.status(404).json({ success: false, message: 'Resource not found' });
    }

    const payload = sanitizePayload(req.body, resource.blockedFields);
    if (req.params.resource === 'users') {
      if (payload.password && typeof payload.password !== 'string') {
        return res.status(400).json({ success: false, message: 'Password must be a string' });
      }
    }
    const created = await resource.model.create(payload);

    if (req.params.resource === 'jerseys') {
      await createSystemNotification({
        title: 'New Jersey Available',
        message: `${created.name || 'A new jersey'} has been added to the shop.`,
        type: 'Shop',
        trigger: 'JerseyCreated',
        resource: 'jerseys',
        resourceId: created._id
      });
    }

    if (req.params.resource === 'matches') {
      const status = String(created.status || '').toLowerCase();
      if (status === 'scheduled' || status === 'upcoming') {
        await createSystemNotification({
          title: 'Upcoming Match',
          message: `APR FC vs ${created.opponent || 'Opponent'} is scheduled soon.`,
          type: 'Match',
          trigger: 'MatchScheduled',
          resource: 'matches',
          resourceId: created._id
        });
      }
    }

    if (req.params.resource === 'notifications') {
      const updates = {};
      if (!created.trigger) updates.trigger = 'Manual';
      if (!created.type) updates.type = 'Admin';
      if (!created.audience) updates.audience = 'All Users';
      if (Object.keys(updates).length) {
        await resource.model.findByIdAndUpdate(created._id, updates, { new: true });
      }
    }

    return res.status(201).json({ success: true, data: created });
  } catch (error) {
    console.error('Admin create error:', error);
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      error: error.message
    });
  }
});

router.put('/:resource/:id', async (req, res) => {
  try {
    const resource = getResource(req.params.resource);
    if (!resource) {
      return res.status(404).json({ success: false, message: 'Resource not found' });
    }

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid ID' });
    }

    const payload = sanitizePayload(req.body, resource.blockedFields);
    if (req.params.resource === 'users') {
      // Do not allow password changes via generic update endpoint.
      delete payload.password;
    }
    const updated = await resource.model.findByIdAndUpdate(
      req.params.id,
      payload,
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Record not found' });
    }

    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    console.error('Admin update error:', error);
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      error: error.message
    });
  }
});

router.delete('/:resource/:id', async (req, res) => {
  try {
    const resource = getResource(req.params.resource);
    if (!resource) {
      return res.status(404).json({ success: false, message: 'Resource not found' });
    }

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid ID' });
    }

    const deleted = await resource.model.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Record not found' });
    }

    return res.status(200).json({ success: true, message: 'Deleted successfully' });
  } catch (error) {
    console.error('Admin delete error:', error);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
