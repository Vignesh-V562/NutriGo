const User = require('../models/User');

class UserRepository {
  async findByEmail(email) {
    return await User.findOne({ email: email.toLowerCase() });
  }

  async findByEmailWithPassword(email) {
    return await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');
  }

  async findById(id) {
    return await User.findById(id).select('-passwordHash');
  }

  async findAll() {
    return await User.find().select('-passwordHash');
  }

  async create(userData) {
    const user = new User(userData);
    return await user.save();
  }

  async updateByEmail(email, updateData) {
    return await User.findOneAndUpdate(
      { email: email.toLowerCase() },
      { $set: updateData },
      { new: true, upsert: true, runValidators: true }
    );
  }
}

module.exports = new UserRepository();
