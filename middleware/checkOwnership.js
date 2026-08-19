const mongoose = require('mongoose');
const Order = require('../models/Order');

const checkUserSelfOrAdmin = (req, res, next) => {
  const userId = req.params.id || req.params.userId;
  
  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Authentication required.' });
  }

  // Allow if requesting user matches the target, or user is an admin
  if (req.user._id.toString() === userId || req.user.role === 'admin') {
    return next();
  }

  return res.status(403).json({
    success: false,
    message: 'Access Denied: You do not have permission to view or modify this resource.'
  });
};

const checkOrderOwnership = async (req, res, next) => {
  const { orderId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    return res.status(400).json({ success: false, message: 'Invalid order ID format.' });
  }

  try {
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required.' });
    }

    // Allow access if:
    // 1. User placed the order
    // 2. User is an admin
    if (order.userId.toString() === req.user._id.toString() || req.user.role === 'admin') {
      req.order = order;
      return next();
    }

    return res.status(403).json({
      success: false,
      message: 'Access Denied: You are not authorized to access this order.'
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  checkUserSelfOrAdmin,
  checkOrderOwnership
};
