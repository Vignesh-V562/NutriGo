const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../app');
const User = require('../models/User');
const Order = require('../models/Order');
const FoodItem = require('../models/FoodItem');
const Restaurant = require('../models/Restaurant');

jest.mock('../models/User');
jest.mock('../models/Order');
jest.mock('../models/FoodItem');
jest.mock('../models/Restaurant');

describe('Checkout and Recommendations Systems', () => {
  const jwtSecret = process.env.JWT_SECRET || 'test-secret';
  let customerToken;

  beforeAll(() => {
    process.env.JWT_SECRET = jwtSecret;
    customerToken = jwt.sign({ id: 'customer_123' }, jwtSecret);
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Idempotent Checkout', () => {
    it('should return existing order details if the idempotency key already exists', async () => {
      User.findById.mockResolvedValue({ _id: 'customer_123', role: 'customer', email: 'test@example.com' });
      
      const mockOrder = {
        _id: 'order_123',
        userId: 'customer_123',
        total: 500,
        razorpayOrderId: 'rzp_order_999'
      };
      
      Order.findOne.mockResolvedValue(mockOrder);

      const res = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${customerToken}`)
        .set('idempotency-key', 'uuid-key-xyz')
        .send({
          userId: 'customer_123',
          restaurantId: 'res_abc',
          items: [{ name: 'Salad', quantity: 2, price: 100 }],
          deliveryInfo: { name: 'John Doe', address: '123 St' },
          total: 200
        });

      expect(res.statusCode).toEqual(200);
      expect(res.body.success).toBe(true);
      expect(res.body.order._id).toEqual('order_123');
      expect(res.body.message).toContain('already processed');
      
      // Ensure it doesn't create new order records
      expect(Order.prototype.save).not.toHaveBeenCalled();
    });
  });

  describe('Inventory Guard', () => {
    it('should throw an error and abort checkout if requested quantity exceeds stock', async () => {
      User.findById.mockResolvedValue({ _id: 'customer_123', role: 'customer', email: 'test@example.com' });
      Order.findOne.mockResolvedValue(null);
      
      // Return null representing stock is lower than requested quantity
      FoodItem.findOneAndUpdate.mockResolvedValue(null);

      const res = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          userId: 'customer_123',
          restaurantId: 'res_abc',
          items: [{ name: 'Out of Stock Pizza', quantity: 5, price: 100 }],
          deliveryInfo: { name: 'John Doe', address: '123 St' },
          total: 500
        });

      expect(res.statusCode).toEqual(400);
      expect(res.body.success).toBe(false);
      expect(res.body.details).toContain('Insufficient stock');
    });
  });

  describe('Recommendation System', () => {
    it('should return top-rated active restaurants fallback if order history is empty', async () => {
      User.findById.mockResolvedValue({ _id: 'customer_123', role: 'customer' });
      Order.find.mockResolvedValue([]); // no history
      
      const mockRecommendations = [
        { _id: 'res_1', name: 'Highly Rated Cafe', rating: 4.8, cuisine: ['Fast Food'], isActive: true }
      ];

      // Chain of mocks for Restaurant sort and limit
      const mockLimit = jest.fn().mockResolvedValue(mockRecommendations);
      const mockSort = jest.fn().mockReturnValue({ limit: mockLimit });
      Restaurant.find.mockReturnValue({ sort: mockSort });

      const res = await request(app)
        .get('/api/restaurants/recommendations')
        .set('Authorization', `Bearer ${customerToken}`);

      expect(res.statusCode).toEqual(200);
      expect(res.body.success).toBe(true);
      expect(res.body.recommendations).toHaveLength(1);
      expect(res.body.recommendations[0].name).toEqual('Highly Rated Cafe');
    });
  });
});
