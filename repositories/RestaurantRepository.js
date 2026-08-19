const Restaurant = require('../models/Restaurant');

class RestaurantRepository {
  async findById(id) {
    return await Restaurant.findById(id).populate('owner');
  }

  async findAll() {
    return await Restaurant.find().populate('owner');
  }

  async findPaginated({ query, skip, limit }) {
    return await Restaurant.find(query)
      .populate('owner')
      .skip(skip)
      .limit(limit);
  }

  async count(query) {
    return await Restaurant.countDocuments(query);
  }

  async create(restaurantData) {
    const restaurant = new Restaurant(restaurantData);
    return await restaurant.save();
  }
}

module.exports = new RestaurantRepository();
