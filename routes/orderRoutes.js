const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Razorpay = require('razorpay');
const Order = require('../models/Order');
const { validateTransition } = require('../utils/orderStatusMachine');
const { protect, restrictTo } = require('../middleware/authMiddleware');
const { checkUserSelfOrAdmin, checkOrderOwnership } = require('../middleware/checkOwnership');
const { addNotificationJob } = require('../utils/queue');

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'dummy_key',
  key_secret: process.env.RAZORPAY_SECRET || 'dummy_secret'
});

router.post('/orders', protect, async (req, res) => {
  const { userId, restaurantId, items, deliveryInfo, total } = req.body;
  const idempotencyKey = req.headers['idempotency-key'];

  // 1. Check idempotency key first to block duplicate billing
  if (idempotencyKey) {
    try {
      const existingOrder = await Order.findOne({ idempotencyKey });
      if (existingOrder) {
        return res.status(200).json({
          success: true,
          message: 'Order already processed (idempotent response).',
          order: existingOrder,
          razorpayOrder: {
            id: existingOrder.razorpayOrderId,
            amount: Math.round(existingOrder.total * 100),
            currency: 'INR'
          }
        });
      }
    } catch (err) {
      console.error('Idempotency check failed:', err);
    }
  }

  // 2. Start a session for transactions if replica set is active
  let session = null;
  try {
    session = await mongoose.startSession();
    session.startTransaction();
  } catch (e) {
    session = null; // graceful fallback for standalone MongoDB instances without replica sets
  }

  try {
    // 3. Decrement food item stock atomically (Inventory Guard)
    const FoodItem = require('../models/FoodItem');
    for (const item of items) {
      const query = {};
      if (item.foodItemId) {
        query._id = item.foodItemId;
      } else {
        query.name = item.name;
        query.restaurantId = restaurantId;
      }

      const updatedFood = await FoodItem.findOneAndUpdate(
        {
          ...query,
          $or: [
            { stock: { $exists: false } },
            { stock: { $gte: item.quantity } }
          ]
        },
        { $inc: { stock: -item.quantity } },
        session ? { session, new: true } : { new: true }
      );

      if (!updatedFood) {
        throw new Error(`Insufficient stock for item: ${item.name}`);
      }
    }

    // 4. Create and save new order
    const newOrder = new Order({
      userId,
      restaurantId,
      items,
      deliveryInfo,
      total,
      status: 'Processing',
      paymentStatus: 'Pending',
      idempotencyKey
    });

    const savedOrder = session ? await newOrder.save({ session }) : await newOrder.save();

    const options = {
      amount: Math.round(total * 100), // amount in paise
      currency: 'INR',
      receipt: `receipt_order_${savedOrder._id}`
    };

    let razorpayOrder;
    try {
      razorpayOrder = await razorpay.orders.create(options);
    } catch (razorError) {
      console.error('Razorpay order creation failed:', razorError.message || razorError);
      // Abort transaction so no invalid order is saved in DB
      if (session) {
        await session.abortTransaction();
        session.endSession();
      } else {
        // No session — manually delete the partially-saved order
        await Order.findByIdAndDelete(savedOrder._id).catch(() => {});
      }
      return res.status(503).json({
        success: false,
        error: 'Payment gateway unavailable',
        details: 'Razorpay authentication failed. Please check your API keys and try again.'
      });
    }

    savedOrder.razorpayOrderId = razorpayOrder.id;
    session ? await savedOrder.save({ session }) : await savedOrder.save();

    // 5. Commit transaction
    if (session) {
      await session.commitTransaction();
      session.endSession();
    }

    // Trigger asynchronous order confirmation email notification
    await addNotificationJob('orderConfirmation', { email: req.user.email, order: savedOrder });

    res.status(201).json({
      success: true,
      message: 'Order placed, pending payment.',
      order: savedOrder,
      razorpayOrder
    });
  } catch (err) {
    if (session) {
      await session.abortTransaction();
      session.endSession();
    }
    console.error('Order placement error:', err);
    res.status(400).json({ success: false, error: 'Failed to place order', details: err.message });
  }
});



router.get('/orders/user/:userId', protect, checkUserSelfOrAdmin, async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.params.userId }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

router.get('/order/:orderId', protect, checkOrderOwnership, async (req, res) => {
  res.json(req.order);
});


router.patch('/orders/:orderId/status', protect, restrictTo('admin', 'restaurantOwner', 'deliveryPartner'), async (req, res) => {
  const { orderId } = req.params;
  const { status } = req.body;

  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    return res.status(400).json({ success: false, message: 'Invalid order ID format.' });
  }

  if (!status) {
    return res.status(400).json({ success: false, message: 'Status is required.' });
  }

  try {
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    // Validate state machine transition
    const transition = validateTransition(order.status, status);
    if (!transition.isValid) {
      return res.status(400).json({ success: false, message: transition.message });
    }

    // Update status
    order.status = status;
    await order.save();

    // Broadcast status change to the specific order's Socket.io room
    if (req.io) {
      req.io.to(orderId).emit('orderStatusUpdated', {
        orderId,
        status,
        updatedAt: new Date()
      });
      console.log(`[Socket] Broadcasted status update for order ${orderId} to: ${status}`);
    }

    // Trigger asynchronous status update email notification
    const User = require('../models/User');
    const customer = await User.findById(order.userId);
    if (customer) {
      await addNotificationJob('orderStatusUpdate', { email: customer.email, orderId: order._id, status });
    }

    res.status(200).json({
      success: true,
      message: 'Order status updated successfully.',
      order
    });
  } catch (err) {
    console.error('Failed to update order status:', err);
    res.status(500).json({ success: false, message: 'Failed to update status.', details: err.message });
  }
});

module.exports = router;
