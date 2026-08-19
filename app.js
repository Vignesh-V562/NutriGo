require('dotenv').config(); // MUST be first — loads env vars before routes initialize Razorpay
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const restaurantRoutes = require('./routes/RestaurantController');
const userRoutes = require('./routes/UserController');
const foodItemRoutes = require('./routes/FoodItemController');
const orderRoutes = require('./routes/orderRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const authRoutes = require('./routes/authRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const recommendationRoutes = require('./routes/recommendationRoutes');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 8000;
const DB_URL = process.env.MONGO_URI;

const allowedOrigins = [
  "https://app-nutrigo.vercel.app",
  "http://localhost:5173",
  "http://localhost:3000"
];

const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    methods: ["GET", "POST", "PATCH"],
    credentials: true
  }
});

io.on('connection', (socket) => {
  console.log(`Socket connected: ${socket.id}`);
  
  socket.on('joinOrder', (orderId) => {
    console.log(`Socket ${socket.id} joined room: ${orderId}`);
    socket.join(orderId);
  });

  socket.on('disconnect', () => {
    console.log(`Socket disconnected: ${socket.id}`);
  });
});

// Mount security headers globally
app.use(helmet());

// Expose Socket.io to Express requests
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Configure global rate limiter
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per window
  standardHeaders: true, // Return rate limit info in standard headers
  legacyHeaders: false, // Disable X-RateLimit-* headers
  skip: (req) => req.method === 'OPTIONS', // Skip CORS preflight checks
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again after 15 minutes.'
  }
});

// Apply global rate limiter to API routes
app.use('/api', globalLimiter);

app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));

app.use(express.json({
  verify: (req, res, buf) => {
    req.rawBody = buf;
  }
}));
app.use(cookieParser());
mongoose.connect(DB_URL);
mongoose.connect(DB_URL, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB Connection Error:', err.message));



// Use routes
app.use('/api', recommendationRoutes);
app.use('/api', restaurantRoutes);
app.use('/api', foodItemRoutes);
app.use('/api', userRoutes);
app.use('/api', authRoutes);

app.use('/api', orderRoutes);
app.use('/api', reviewRoutes);
app.use('/api', paymentRoutes);
app.use('/api', analyticsRoutes);

// Global Error Handler
const errorHandler = require('./middleware/errorMiddleware');
app.use(errorHandler);

if (require.main === module) {
  server.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
}

module.exports = app;
