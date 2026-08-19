
const express = require('express');
const router = express.Router();
const RestaurantService = require('../services/RestaurantService');
const { protect, restrictTo } = require('../middleware/authMiddleware');

router.post('/add-restaurant', protect, restrictTo('admin', 'restaurantOwner'), async (req, res) => {
  try {
    const restaurant = await RestaurantService.createRestaurant(req.body);
    res.status(201).json({ message: 'Restaurant saved!', restaurant });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to save restaurant', details: err.message });
  }
});

router.get('/restaurants', async (req, res) => {
  try {
    const { page, limit, search, cuisine, lat, lng, maxDistance } = req.query;
    const result = await RestaurantService.getRestaurants({ page, limit, search, cuisine, lat, lng, maxDistance });

    // Maintain backward compatibility for pages requesting raw restaurant arrays
    if (page || limit || search || cuisine || lat || lng) {
      res.json(result);
    } else {
      res.json(result.restaurants);
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch restaurants', details: err.message });
  }
});

router.get('/restaurants/:id', async (req, res) => {
  try {
    const restaurant = await RestaurantService.getRestaurantById(req.params.id);
    if (!restaurant) {
      return res.status(404).json({ error: 'Restaurant not found' });
    }
    res.json(restaurant);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error', details: err.message });
  }
});

module.exports = router;
