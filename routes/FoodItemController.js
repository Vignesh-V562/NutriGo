const express = require('express');
const router = express.Router();
const FoodItem = require('../models/FoodItem');
const { protect, restrictTo } = require('../middleware/authMiddleware');
const cache = require('../utils/cache');

router.post('/add-food-item', protect, restrictTo('admin', 'restaurantOwner'), async (req, res) => {
  try {
    const foodItem = new FoodItem(req.body);
    await foodItem.save();

    // Invalidate restaurant menu cache
    if (req.body.restaurantId) {
      await cache.del(`fooditems:restaurant:${req.body.restaurantId}`);
    }

    res.status(201).json({ message: 'Food item saved!', foodItem });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to save food item', details: err.message });
  }
});


router.get('/food-items', async (req, res) => {
  try {
    const items = await FoodItem.find().sort({ price: -1 }); // you can sort by rating if added
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch food items' });
  }
});

router.get('/food-items-by-restaurant', async (req, res) => {
  const { restaurantId } = req.query;
  if (!restaurantId) return res.status(400).json({ error: 'Missing restaurantId' });

  const cacheKey = `fooditems:restaurant:${restaurantId}`;
  const cachedData = await cache.get(cacheKey);
  if (cachedData) {
    return res.json(cachedData);
  }

  try {
    const items = await FoodItem.find({ restaurantId });
    await cache.set(cacheKey, items, 3600);
    res.json(items);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});


router.get('/food-items/:id', async (req, res) => {
  try {
    const item = await FoodItem.findById(req.params.id).populate('restaurantId');
    if (!item) {
      return res.status(404).json({ error: 'Food item not found' });
    }
    res.json(item);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
