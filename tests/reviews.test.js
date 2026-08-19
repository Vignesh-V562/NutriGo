const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../app');
const User = require('../models/User');
const Order = require('../models/Order');
const Review = require('../models/Review');

jest.mock('../models/User');
jest.mock('../models/Order');
jest.mock('../models/Review');

describe('Reviews and Ratings System', () => {
  const jwtSecret = process.env.JWT_SECRET || 'test-secret';
  let customerToken;

  beforeAll(() => {
    process.env.JWT_SECRET = jwtSecret;
    customerToken = jwt.sign({ id: 'customer_123' }, jwtSecret);
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should block review submission for unauthenticated users', async () => {
    const res = await request(app).post('/api/reviews').send({ orderId: 'order_123', rating: 5 });
    expect(res.statusCode).toEqual(401);
  });

  it('should block review submission if the order does not exist', async () => {
    User.findById.mockResolvedValue({ _id: 'customer_123', role: 'customer' });
    Order.findById.mockResolvedValue(null);

    const res = await request(app)
      .post('/api/reviews')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ orderId: 'order_123', rating: 5 });

    expect(res.statusCode).toEqual(404);
    expect(res.body.message).toContain('Order not found');
  });

  it('should block review if the order is not delivered', async () => {
    User.findById.mockResolvedValue({ _id: 'customer_123', role: 'customer' });
    Order.findById.mockResolvedValue({
      _id: 'order_123',
      userId: 'customer_123',
      status: 'Processing',
      restaurantId: 'res_abc'
    });

    const res = await request(app)
      .post('/api/reviews')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ orderId: 'order_123', rating: 5 });

    expect(res.statusCode).toEqual(400);
    expect(res.body.message).toContain('only review delivered orders');
  });

  it('should block review if the order belongs to a different customer', async () => {
    User.findById.mockResolvedValue({ _id: 'customer_123', role: 'customer' });
    Order.findById.mockResolvedValue({
      _id: 'order_123',
      userId: 'customer_999', // different user!
      status: 'Delivered',
      restaurantId: 'res_abc'
    });

    const res = await request(app)
      .post('/api/reviews')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ orderId: 'order_123', rating: 5 });

    expect(res.statusCode).toEqual(403);
    expect(res.body.message).toContain('permission to review');
  });

  it('should block review if a review already exists for this order', async () => {
    User.findById.mockResolvedValue({ _id: 'customer_123', role: 'customer' });
    Order.findById.mockResolvedValue({
      _id: 'order_123',
      userId: 'customer_123',
      status: 'Delivered',
      restaurantId: 'res_abc'
    });
    Review.findOne.mockResolvedValue({ _id: 'prev_review_id' });

    const res = await request(app)
      .post('/api/reviews')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ orderId: 'order_123', rating: 5 });

    expect(res.statusCode).toEqual(400);
    expect(res.body.message).toContain('already reviewed this order');
  });
});
