const RestaurantRepository = require('../repositories/RestaurantRepository');
const cache = require('../utils/cache');

class RestaurantService {
  async getRestaurants({ page = 1, limit = 10, search = '', cuisine = '', lat, lng, maxDistance }) {
    const cacheKey = `restaurants:list:page=${page}:limit=${limit}:search=${search}:cuisine=${cuisine}:lat=${lat || ''}:lng=${lng || ''}:maxDistance=${maxDistance || ''}`;
    
    // Check cache
    const cachedData = await cache.get(cacheKey);
    if (cachedData) {
      return cachedData;
    }

    const query = { isActive: true };

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    if (cuisine) {
      query.cuisine = { $in: [new RegExp(cuisine, 'i')] };
    }

    // Geospatial search query
    if (lat && lng) {
      query.locationGeo = {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)] // [longitude, latitude]
          },
          $maxDistance: parseInt(maxDistance, 10) || 10000 // default 10km in meters
        }
      };
    }

    const parsedPage = Math.max(1, parseInt(page, 10));
    const parsedLimit = Math.max(1, parseInt(limit, 10));
    const skip = (parsedPage - 1) * parsedLimit;

    const [restaurants, total] = await Promise.all([
      RestaurantRepository.findPaginated({ query, skip, limit: parsedLimit }),
      RestaurantRepository.count(query)
    ]);

    const result = {
      restaurants,
      pagination: {
        total,
        page: parsedPage,
        limit: parsedLimit,
        pages: Math.ceil(total / parsedLimit)
      }
    };

    // Store in cache
    await cache.set(cacheKey, result, 3600);

    return result;
  }

  async getRestaurantById(id) {
    const cacheKey = `restaurants:details:${id}`;
    
    // Check cache
    const cachedData = await cache.get(cacheKey);
    if (cachedData) {
      return cachedData;
    }

    const restaurant = await RestaurantRepository.findById(id);
    if (restaurant) {
      // Store in cache
      await cache.set(cacheKey, restaurant, 3600);
    }
    return restaurant;
  }

  async createRestaurant(restaurantData) {
    // Dynamically create or link owner user if ownerCredentials are provided
    if (restaurantData.ownerCredentials) {
      const User = require('../models/User');
      const bcrypt = require('bcryptjs');
      const email = `${restaurantData.ownerCredentials.username.toLowerCase()}@restaurant.com`;
      
      let user = await User.findOne({ email });
      if (!user) {
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(restaurantData.ownerCredentials.password, salt);
        user = new User({
          name: restaurantData.ownerCredentials.username,
          email,
          passwordHash,
          phone: '1111111111',
          role: 'restaurantOwner'
        });
        await user.save();
      }
      restaurantData.owner = user._id;
    }

    // Populate GeoJSON Point for 2dsphere indexing
    if (restaurantData.location && restaurantData.location.lat && restaurantData.location.lng) {
      restaurantData.locationGeo = {
        type: 'Point',
        coordinates: [parseFloat(restaurantData.location.lng), parseFloat(restaurantData.location.lat)]
      };
    }

    const restaurant = await RestaurantRepository.create(restaurantData);
    
    // Invalidate list caches
    await cache.delPattern('restaurants:list:*');
    
    return restaurant;
  }
}

module.exports = new RestaurantService();
