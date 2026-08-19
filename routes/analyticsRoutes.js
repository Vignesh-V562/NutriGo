const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const { protect, restrictTo } = require('../middleware/authMiddleware');

router.get('/admin/analytics', protect, restrictTo('admin'), async (req, res) => {
  try {
    const last7Days = new Date();
    last7Days.setDate(last7Days.getDate() - 7);

    const [summary, statusDistribution, popularItems, dailyTrends] = await Promise.all([
      // 1. Key Statistics Summary (Total Revenue, Total Orders, Average Value)
      Order.aggregate([
        { $match: { paymentStatus: 'Paid' } },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: '$total' },
            ordersCount: { $sum: 1 },
            avgOrderValue: { $avg: '$total' }
          }
        }
      ]),

      // 2. Orders by Status (Distribution)
      Order.aggregate([
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 }
          }
        }
      ]),

      // 3. Popular Menu Items
      Order.aggregate([
        { $match: { paymentStatus: 'Paid' } },
        { $unwind: '$items' },
        {
          $group: {
            _id: '$items.name',
            quantity: { $sum: '$items.quantity' },
            revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } }
          }
        },
        { $sort: { quantity: -1 } },
        { $limit: 5 }
      ]),

      // 4. Daily Sales (Last 7 Days)
      Order.aggregate([
        { $match: { paymentStatus: 'Paid', createdAt: { $gte: last7Days } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            revenue: { $sum: '$total' },
            ordersCount: { $sum: 1 }
          }
        },
        { $sort: { _id: 1 } }
      ])
    ]);

    // Format clean fallback outputs if summary is empty
    const statsSummary = summary[0] || {
      totalRevenue: 0,
      ordersCount: 0,
      avgOrderValue: 0
    };

    res.status(200).json({
      success: true,
      stats: {
        summary: statsSummary,
        statusDistribution,
        popularItems,
        dailyTrends
      }
    });
  } catch (err) {
    console.error('Failed to compile admin analytics:', err);
    res.status(500).json({ success: false, message: 'Failed to retrieve analytics dashboard data.', details: err.message });
  }
});

module.exports = router;
