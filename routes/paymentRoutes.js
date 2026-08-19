const express = require('express');
const crypto = require('crypto');
const Razorpay = require('razorpay');
const Order = require('../models/Order');
const router = express.Router();
require('dotenv').config();

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'dummy_key',
  key_secret: process.env.RAZORPAY_SECRET || 'dummy_secret',
});

router.post('/payment/orders', async (req, res) => {
  try {
    const { amount } = req.body;

    const options = {
      amount: amount * 100, // Razorpay expects amount in paise
      currency: 'INR',
      receipt: `receipt_order_${Date.now()}`,
    };

    const order = await razorpay.orders.create(options);
    res.json(order);
  } catch (error) {
    console.error('Error creating Razorpay order:', error);
    res.status(500).json({ error: 'Failed to create order' });
  }
});

// Secure Razorpay Webhook to update payment status
router.post('/payment/webhook', async (req, res) => {
  const signature = req.headers['x-razorpay-signature'];
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET || 'super-secret-webhook-key';

  if (!signature) {
    return res.status(400).json({ success: false, message: 'Signature header is missing.' });
  }

  try {
    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(req.rawBody)
      .digest('hex');

    if (expectedSignature !== signature) {
      return res.status(400).json({ success: false, message: 'Invalid cryptographic signature.' });
    }

    const event = req.body.event;
    const payload = req.body.payload;

    if (event === 'payment.captured') {
      const paymentEntity = payload.payment.entity;
      const razorpayOrderId = paymentEntity.order_id;
      const razorpayPaymentId = paymentEntity.id;

      // Idempotency: verify if this payment order has already been updated
      const order = await Order.findOne({ razorpayOrderId });
      if (order) {
        if (order.paymentStatus === 'Paid') {
          return res.status(200).json({ success: true, message: 'Webhook already processed (Idempotent).' });
        }
        
        // Update order status to Paid and Preparing
        order.paymentStatus = 'Paid';
        order.status = 'Preparing';
        order.razorpayPaymentId = razorpayPaymentId;
        await order.save();
        console.log(`[Webhook] Order ${order._id} successfully marked as PAID.`);
      } else {
        console.warn(`[Webhook] Order not found for razorpayOrderId: ${razorpayOrderId}`);
      }
    } else if (event === 'payment.failed') {
      const paymentEntity = payload.payment.entity;
      const razorpayOrderId = paymentEntity.order_id;

      const order = await Order.findOne({ razorpayOrderId });
      if (order) {
        order.paymentStatus = 'Failed';
        await order.save();
        console.log(`[Webhook] Order ${order._id} marked as FAILED.`);
      }
    }

    res.status(200).json({ success: true, message: 'Webhook processed.' });
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(500).json({ success: false, message: 'Webhook processing failed.' });
  }
});

// Client-side payment verification (used in development where webhooks can't reach localhost)
// Called by frontend immediately after Razorpay handler fires with the payment response
router.post('/payment/verify', async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return res.status(400).json({ success: false, message: 'Missing payment verification fields.' });
  }

  try {
    // Verify HMAC signature: razorpay_order_id + "|" + razorpay_payment_id signed with key_secret
    const keySecret = process.env.RAZORPAY_SECRET;
    const expectedSignature = crypto
      .createHmac('sha256', keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      console.warn('[PaymentVerify] Signature mismatch — possible tampered request.');
      return res.status(400).json({ success: false, message: 'Payment signature verification failed.' });
    }

    // Signature valid — find and update the order
    const order = await Order.findOne({ razorpayOrderId: razorpay_order_id });
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found for this payment.' });
    }

    if (order.paymentStatus === 'Paid') {
      return res.status(200).json({ success: true, message: 'Payment already verified (idempotent).' , order });
    }

    order.paymentStatus = 'Paid';
    order.status = 'Preparing';
    order.razorpayPaymentId = razorpay_payment_id;
    await order.save();

    console.log(`[PaymentVerify] Order ${order._id} marked as PAID via client verification.`);
    res.status(200).json({ success: true, message: 'Payment verified successfully.', order });

  } catch (error) {
    console.error('[PaymentVerify] Error:', error);
    res.status(500).json({ success: false, message: 'Payment verification failed on server.' });
  }
});

module.exports = router;
