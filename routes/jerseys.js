const express = require('express');
const Jersey = require('../models/Jersey');
const { auth, authorize, requirePermission } = require('../middleware/auth');
const { validateJerseyCreation } = require('../middleware/validation');
const { paginate, createPaginationResponse } = require('../utils/helpers');

const router = express.Router();

// @route   GET /api/jerseys
// @desc    Get all jerseys
// @access  Public
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const { skip, limit: queryLimit } = paginate(page, limit);
    
    // Build query
    const query = {};
    if (req.query.type) {
      query.type = req.query.type;
    }
    if (req.query.category) {
      query.category = req.query.category;
    }
    if (req.query.status) {
      query.status = req.query.status;
    }
    if (req.query.search) {
      query.$or = [
        { name: { $regex: req.query.search, $options: 'i' } },
        { description: { $regex: req.query.search, $options: 'i' } },
        { tags: { $in: [new RegExp(req.query.search, 'i')] } }
      ];
    }
    if (req.query.minPrice || req.query.maxPrice) {
      query.price = {};
      if (req.query.minPrice) query.price.$gte = parseFloat(req.query.minPrice);
      if (req.query.maxPrice) query.price.$lte = parseFloat(req.query.maxPrice);
    }

    const jerseys = await Jersey.find(query)
      .sort({ isFeatured: -1, createdAt: -1 })
      .skip(skip)
      .limit(queryLimit);

    const total = await Jersey.countDocuments(query);

    res.status(200).json(
      createPaginationResponse(jerseys, page, limit, total)
    );
  } catch (error) {
    console.error('Get jerseys error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/jerseys/featured
// @desc    Get featured jerseys
// @access  Public
router.get('/featured', async (req, res) => {
  try {
    const jerseys = await Jersey.find({ isFeatured: true, status: 'Active' })
      .sort({ createdAt: -1 })
      .limit(6);

    res.status(200).json({
      success: true,
      jerseys
    });
  } catch (error) {
    console.error('Get featured jerseys error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/jerseys/:id
// @desc    Get jersey by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const jersey = await Jersey.findById(req.params.id);

    if (!jersey) {
      return res.status(404).json({
        success: false,
        message: 'Jersey not found'
      });
    }

    // Increment views
    await jersey.incrementViews();

    res.status(200).json({
      success: true,
      jersey
    });
  } catch (error) {
    console.error('Get jersey error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   POST /api/jerseys
// @desc    Create new jersey
// @access  Private/Admin
router.post('/', auth, requirePermission('Product Management'), validateJerseyCreation, async (req, res) => {
  try {
    const jersey = await Jersey.create(req.body);

    res.status(201).json({
      success: true,
      jersey
    });
  } catch (error) {
    console.error('Create jersey error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   PUT /api/jerseys/:id
// @desc    Update jersey
// @access  Private/Admin
router.put('/:id', auth, requirePermission('Product Management'), async (req, res) => {
  try {
    const jersey = await Jersey.findById(req.params.id);

    if (!jersey) {
      return res.status(404).json({
        success: false,
        message: 'Jersey not found'
      });
    }

    const updatedJersey = await Jersey.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      jersey: updatedJersey
    });
  } catch (error) {
    console.error('Update jersey error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   DELETE /api/jerseys/:id
// @desc    Delete jersey
// @access  Private/Admin
router.delete('/:id', auth, requirePermission('Product Management'), async (req, res) => {
  try {
    const jersey = await Jersey.findById(req.params.id);

    if (!jersey) {
      return res.status(404).json({
        success: false,
        message: 'Jersey not found'
      });
    }

    await Jersey.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Jersey deleted successfully'
    });
  } catch (error) {
    console.error('Delete jersey error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;
