const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
  restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now }
});

// Static method to calculate average rating of a restaurant and update the Restaurant document
reviewSchema.statics.calcAverageRating = async function(restaurantId) {
  const stats = await this.aggregate([
    { $match: { restaurantId } },
    {
      $group: {
        _id: '$restaurantId',
        nRating: { $sum: 1 },
        avgRating: { $avg: '$rating' }
      }
    }
  ]);

  const Restaurant = mongoose.model('Restaurant');
  if (stats.length > 0) {
    await Restaurant.findByIdAndUpdate(restaurantId, {
      rating: parseFloat(stats[0].avgRating.toFixed(1))
    });
  } else {
    await Restaurant.findByIdAndUpdate(restaurantId, {
      rating: 3.5 // default fallback rating
    });
  }
};

// Call calcAverageRating after save
reviewSchema.post('save', function() {
  this.constructor.calcAverageRating(this.restaurantId);
});

// Call calcAverageRating after remove
reviewSchema.post('remove', function() {
  this.constructor.calcAverageRating(this.restaurantId);
});

module.exports = mongoose.model('Review', reviewSchema);
