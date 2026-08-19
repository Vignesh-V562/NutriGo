const express = require('express');
const router = express.Router();
const Review = require('../models/Review');
const Order = require('../models/Order');
const { protect } = require('../middleware/authMiddleware');

router.post('/reviews', protect, async (req, res) => {
  const { orderId, rating, comment } = req.body;

  if (!orderId || !rating) {
    return res.status(400).json({ success: false, message: 'OrderId and rating are required.' });
  }

  try {
    // 1. Fetch order and check existence
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    // 2. Enforce order ownership (IDOR prevention)
    if (order.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'You do not have permission to review this order.' });
    }

    // 3. Enforce order status is 'Delivered'
    if (order.status !== 'Delivered') {
      return res.status(400).json({ success: false, message: 'You can only review delivered orders.' });
    }

    // 4. Enforce single review limit (duplicate prevention)
    const existingReview = await Review.findOne({ orderId });
    if (existingReview) {
      return res.status(400).json({ success: false, message: 'You have already reviewed this order.' });
    }

    // 5. Build and save the review safely
    const review = new Review({
      userId: req.user._id,
      orderId,
      restaurantId: order.restaurantId,
      rating,
      comment: comment || ''
    });

    await review.save();
    res.status(201).json({ success: true, message: 'Review submitted successfully.', review });
  } catch (err) {
    console.error('Failed to submit review:', err);
    res.status(500).json({ success: false, message: 'Failed to submit review.', details: err.message });
  }
});

router.get('/reviews/:restaurantId', async (req, res) => {
  try {
    const reviews = await Review.find({ restaurantId: req.params.restaurantId })
      .populate('userId', 'name')
      .sort({ createdAt: -1 });
    res.json(reviews);
  } catch (err) {
    console.error('Failed to fetch reviews:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch reviews.' });
  }
});

module.exports = router;
