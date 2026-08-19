const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Restaurant = require('../models/Restaurant');
const { protect } = require('../middleware/authMiddleware');

router.get('/restaurants/recommendations', protect, async (req, res) => {
  try {
    // 1. Fetch user's order history
    const userOrders = await Order.find({ userId: req.user._id })
      .select('restaurantId')
      .limit(10);

    let recommendations = [];
    let orderedRestaurantIds = [];

    if (userOrders.length > 0) {
      orderedRestaurantIds = userOrders.map(o => o.restaurantId.toString());
      
      // 2. Fetch restaurants the user has ordered from
      const orderedRestaurants = await Restaurant.find({
        _id: { $in: userOrders.map(o => o.restaurantId) }
      });

      // 3. Extract unique cuisines from ordered restaurants
      const userCuisines = Array.from(
        new Set(orderedRestaurants.flatMap(r => r.cuisine))
      );

      // 4. Recommend OTHER restaurants serving the same cuisines
      recommendations = await Restaurant.find({
        cuisine: { $in: userCuisines },
        _id: { $nin: orderedRestaurants.map(r => r._id) },
        isActive: true
      })
        .sort({ rating: -1 })
        .limit(5);
    }

    // 5. Fallback if recommendations are empty or fewer than 3 (e.g., new user)
    if (recommendations.length < 3) {
      const topRated = await Restaurant.find({
        _id: { $nin: orderedRestaurantIds },
        isActive: true
      })
        .sort({ rating: -1 })
        .limit(5);
      
      // Merge unique restaurants
      const existingIds = new Set(recommendations.map(r => r._id.toString()));
      for (const restaurant of topRated) {
        if (!existingIds.has(restaurant._id.toString())) {
          recommendations.push(restaurant);
        }
      }
    }

    res.status(200).json({
      success: true,
      recommendations: recommendations.slice(0, 5)
    });
  } catch (err) {
    console.error('Failed to get recommendations:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve personalized recommendations.',
      details: err.message
    });
  }
});

module.exports = router;
