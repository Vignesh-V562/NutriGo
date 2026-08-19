const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../app');
const User = require('../models/User');
const Order = require('../models/Order');

jest.mock('../models/User');
jest.mock('../models/Order');

describe('Admin Analytics Dashboard Endpoint', () => {
  const jwtSecret = process.env.JWT_SECRET || 'test-secret';
  let customerToken;
  let adminToken;

  beforeAll(() => {
    process.env.JWT_SECRET = jwtSecret;
    customerToken = jwt.sign({ id: 'customer_123' }, jwtSecret);
    adminToken = jwt.sign({ id: 'admin_123' }, jwtSecret);
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should reject unauthorized access (missing token)', async () => {
    const res = await request(app).get('/api/admin/analytics');
    expect(res.statusCode).toEqual(401);
  });

  it('should reject access to customer role', async () => {
    User.findById.mockResolvedValue({
      _id: 'customer_123',
      role: 'customer'
    });

    const res = await request(app)
      .get('/api/admin/analytics')
      .set('Authorization', `Bearer ${customerToken}`);

    expect(res.statusCode).toEqual(403);
  });

  it('should allow admin role access and return aggregated statistics', async () => {
    User.findById.mockResolvedValue({
      _id: 'admin_123',
      role: 'admin'
    });

    const mockSummary = [{ totalRevenue: 1500, ordersCount: 10, avgOrderValue: 150 }];
    const mockStatusDistribution = [{ _id: 'Delivered', count: 8 }, { _id: 'Preparing', count: 2 }];
    const mockPopularItems = [{ _id: 'Margherita Pizza', quantity: 15, revenue: 1500 }];
    const mockDailyTrends = [{ _id: '2026-07-08', revenue: 1500, ordersCount: 10 }];

    Order.aggregate
      .mockResolvedValueOnce(mockSummary)
      .mockResolvedValueOnce(mockStatusDistribution)
      .mockResolvedValueOnce(mockPopularItems)
      .mockResolvedValueOnce(mockDailyTrends);

    const res = await request(app)
      .get('/api/admin/analytics')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toEqual(200);
    expect(res.body.success).toBe(true);
    expect(res.body.stats.summary).toEqual(mockSummary[0]);
    expect(res.body.stats.statusDistribution).toEqual(mockStatusDistribution);
    expect(res.body.stats.popularItems).toEqual(mockPopularItems);
    expect(res.body.stats.dailyTrends).toEqual(mockDailyTrends);
  });
});
