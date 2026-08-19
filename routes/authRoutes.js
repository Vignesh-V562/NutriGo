const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const rateLimit = require('express-rate-limit');
const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 minutes
  max: 30, // Limit each IP to 30 authentication requests per 5 minutes
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => req.method === 'OPTIONS', // Skip CORS preflight checks
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again after 5 minutes.'
  }
});

// Helper to sign tokens
const signAccessToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'super-secret-access-key', {
    expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m'
  });
};

const signRefreshToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_REFRESH_SECRET || 'super-secret-refresh-key', {
    expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d'
  });
};

const sendTokens = (user, statusCode, res) => {
  const accessToken = signAccessToken(user._id);
  const refreshToken = signRefreshToken(user._id);

  // Cookie options for refresh token
  const cookieOptions = {
    expires: new Date(
      Date.now() + (parseInt(process.env.JWT_REFRESH_COOKIE_EXPIRES_IN || '7') * 24 * 60 * 60 * 1000)
    ),
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'Lax'
  };

  res.cookie('refreshToken', refreshToken, cookieOptions);

  // Remove password from output
  user.passwordHash = undefined;

  res.status(statusCode).json({
    success: true,
    accessToken,
    data: {
      user
    }
  });
};

// SIGNUP
router.post('/auth/signup', authLimiter, async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password.'
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Email is already in use.'
      });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // Create user with placeholder name and phone initially
    const newUser = new User({
      email,
      passwordHash,
      name: email.split('@')[0],
      phone: '0000000000',
      role: 'customer'
    });

    await newUser.save();

    // Trigger asynchronous welcome email notification job
    const { addNotificationJob } = require('../utils/queue');
    await addNotificationJob('welcomeEmail', { email: newUser.email, name: newUser.name || 'User' });

    sendTokens(newUser, 201, res);
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to register user.',
      details: error.message
    });
  }
});

// LOGIN
router.post('/auth/login', authLimiter, async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password.'
      });
    }

    // Check user & password
    const user = await User.findOne({ email }).select('+passwordHash');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({
        success: false,
        message: 'Incorrect email or password.'
      });
    }

    sendTokens(user, 200, res);
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to log in.'
    });
  }
});

// REFRESH TOKEN
router.post('/auth/refresh', async (req, res) => {
  try {
    let refreshToken;
    if (req.cookies && req.cookies.refreshToken) {
      refreshToken = req.cookies.refreshToken;
    }

    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        message: 'No refresh token provided.'
      });
    }

    // Verify token
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET || 'super-secret-refresh-key');

    // Check if user still exists
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User belonging to this token no longer exists.'
      });
    }

    // Issue new access token
    const accessToken = signAccessToken(user._id);
    user.passwordHash = undefined;

    res.status(200).json({
      success: true,
      accessToken,
      data: {
        user
      }
    });
  } catch (error) {
    res.status(401).json({
      success: false,
      message: 'Invalid or expired refresh token.'
    });
  }
});

// LOGOUT
router.post('/auth/logout', (req, res) => {
  res.clearCookie('refreshToken', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'Lax'
  });
  res.status(200).json({
    success: true,
    message: 'Logged out successfully.'
  });
});

module.exports = router;
