const express = require('express');
const Order = require('../models/Order');
const { auth, authorize, requirePermission } = require('../middleware/auth');
const { validateOrderCreation } = require('../middleware/validation');
const { paginate, createPaginationResponse } = require('../utils/helpers');

const router = express.Router();

// @route   GET /api/orders
// @desc    Get all orders (Admin only)
// @access  Private/Admin
router.get('/', auth, authorize('admin'), async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const { skip, limit: queryLimit } = paginate(page, limit);
    
    // Build query
    const query = {};
    if (req.query.status) {
      query.status = req.query.status;
    }
    if (req.query.paymentStatus) {
      query['payment.status'] = req.query.paymentStatus;
    }
    if (req.query.deliveryStatus) {
      query['delivery.status'] = req.query.deliveryStatus;
    }
    if (req.query.search) {
      query.$or = [
        { orderNumber: { $regex: req.query.search, $options: 'i' } },
        { 'customer.name': { $regex: req.query.search, $options: 'i' } },
        { 'customer.email': { $regex: req.query.search, $options: 'i' } }
      ];
    }

    const orders = await Order.find(query)
      .populate('customer.userId', 'firstName lastName email')
      .populate('items.jersey', 'name price')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(queryLimit);

    const total = await Order.countDocuments(query);

    res.status(200).json(
      createPaginationResponse(orders, page, limit, total)
    );
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/orders/my-orders
// @desc    Get current user's orders
// @access  Private
router.get('/my-orders', auth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const { skip, limit: queryLimit } = paginate(page, limit);

    const orders = await Order.find({ 'customer.userId': req.user.id })
      .populate('items.jersey', 'name price images')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(queryLimit);

    const total = await Order.countDocuments({ 'customer.userId': req.user.id });

    res.status(200).json(
      createPaginationResponse(orders, page, limit, total)
    );
  } catch (error) {
    console.error('Get my orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/orders/:id
// @desc    Get order by ID
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('customer.userId', 'firstName lastName email phone')
      .populate('items.jersey', 'name price images material');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Check if user owns the order or is admin
    if (order.customer.userId._id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    res.status(200).json({
      success: true,
      order
    });
  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   POST /api/orders
// @desc    Create new order
// @access  Private
router.post('/', auth, validateOrderCreation, async (req, res) => {
  try {
    const orderData = {
      ...req.body,
      customer: {
        ...req.body.customer,
        userId: req.user.id
      }
    };

    const order = await Order.create(orderData);

    // Update customer stats
    const User = require('../models/User');
    await User.findByIdAndUpdate(req.user.id, {
      $inc: { 'customerInfo.totalOrders': 1, 'customerInfo.totalSpent': order.totalAmount },
      'customerInfo.lastOrderDate': new Date()
    });

    res.status(201).json({
      success: true,
      order
    });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   PUT /api/orders/:id/status
// @desc    Update order status
// @access  Private/Admin
router.put('/:id/status', auth, requirePermission('Order Processing'), async (req, res) => {
  try {
    const { status, notes } = req.body;

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    await order.updateStatus(status, notes);

    res.status(200).json({
      success: true,
      order
    });
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   PUT /api/orders/:id/payment
// @desc    Update payment status
// @access  Private/Admin
router.put('/:id/payment', auth, requirePermission('Financial Reports'), async (req, res) => {
  try {
    const { status, transactionId } = req.body;

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    order.payment.status = status;
    if (transactionId) {
      order.payment.transactionId = transactionId;
    }
    if (status === 'Paid') {
      order.payment.paidAt = new Date();
    }

    await order.save();

    res.status(200).json({
      success: true,
      order
    });
  } catch (error) {
    console.error('Update payment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   POST /api/orders/:id/sms
// @desc    Send SMS notification
// @access  Private/Admin
router.post('/:id/sms', auth, requirePermission('Order Processing'), async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Mark SMS as sent (in production, you would integrate with SMS API)
    await order.markSMSSent();

    res.status(200).json({
      success: true,
      message: 'SMS notification sent successfully'
    });
  } catch (error) {
    console.error('Send SMS error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;
