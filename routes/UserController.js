const express = require('express');
const router = express.Router();
const User = require('../models/User');

router.post('/add-user', async (req, res) => {
  try {
    const { email, password, passwordHash } = req.body;
    const updateData = { ...req.body };
    
    // Hash password if provided in creation/update
    const plainPassword = password || passwordHash;
    if (plainPassword && !plainPassword.startsWith('$2a$') && !plainPassword.startsWith('$2b$')) {
      const bcrypt = require('bcryptjs');
      const salt = await bcrypt.genSalt(10);
      updateData.passwordHash = await bcrypt.hash(plainPassword, salt);
    }
    delete updateData.password;

    const user = await User.findOneAndUpdate(
      { email: email.toLowerCase() },
      { $set: updateData },
      { new: true, upsert: true, runValidators: true }
    );
    res.status(201).send('User added/updated successfully');
  } catch (err) {
    console.error('User creation/update failed:', err);
    res.status(400).send('Error: ' + err.message);
  }
});

router.get('/users/get-user-type', async (req, res) => {
  const email = req.query.email;
  try {
    const user = await User.findOne({ email: email ? email.toLowerCase() : '' }).select('-passwordHash');
    if (!user) return res.status(404).json({ message: 'User not found' });

    res.json({
      userRole: user.role, 
      name: user.name,
      userId: user._id,
      user: user
    });
  } catch (err) {
    console.error('Error in get-user-type:', err);
    res.status(500).json({ message: 'Error retrieving user type' }); 
  }
});



const { protect, restrictTo } = require('../middleware/authMiddleware');
const { checkUserSelfOrAdmin } = require('../middleware/checkOwnership');

router.get('/users/:id', protect, checkUserSelfOrAdmin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-passwordHash');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (err) {
    res.status(500).send(' Error: ' + err.message);
  }
});


router.get('/View-all-users', protect, restrictTo('admin'), async (req, res) => {
  try {
    const users = await User.find().select('-passwordHash'); 
    res.json(users);
  } catch (err) {
    res.status(500).send('Error: ' + err.message);
  }
});

module.exports = router;
