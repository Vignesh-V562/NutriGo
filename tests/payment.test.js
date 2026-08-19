const request = require('supertest');
const crypto = require('crypto');
const app = require('../app');
const Order = require('../models/Order');

jest.mock('../models/Order');

describe('Payment Webhook', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should process paid event and update order status successfully', async () => {
    const payload = {
      event: 'payment.captured',
      payload: {
        payment: {
          entity: {
            id: 'pay_capture_123',
            order_id: 'order_123'
          }
        }
      }
    };

    const payloadString = JSON.stringify(payload);
    const secret = 'super-secret-webhook-key';
    const signature = crypto
      .createHmac('sha256', secret)
      .update(payloadString)
      .digest('hex');

    const mockOrder = {
      _id: 'mongo_order_id',
      paymentStatus: 'Pending',
      status: 'Processing',
      save: jest.fn().mockResolvedValue(true)
    };

    Order.findOne.mockResolvedValue(mockOrder);

    const res = await request(app)
      .post('/api/payment/webhook')
      .set('x-razorpay-signature', signature)
      .send(payload);

    expect(res.statusCode).toEqual(200);
    expect(res.body.success).toBe(true);
    expect(mockOrder.paymentStatus).toBe('Paid');
    expect(mockOrder.status).toBe('Preparing');
    expect(mockOrder.razorpayPaymentId).toBe('pay_capture_123');
    expect(mockOrder.save).toHaveBeenCalled();
  });

  it('should return 400 if signature is invalid', async () => {
    const res = await request(app)
      .post('/api/payment/webhook')
      .set('x-razorpay-signature', 'invalid_signature')
      .send({ event: 'payment.captured' });

    expect(res.statusCode).toEqual(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe('Invalid cryptographic signature.');
  });
});
