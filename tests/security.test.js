const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../app');
const User = require('../models/User');
const Order = require('../models/Order');

jest.mock('../models/User');
jest.mock('../models/Order');

describe('Security and RBAC Middleware', () => {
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

  describe('Authentication Enforcement', () => {
    it('should deny access to protected routes without a token', async () => {
      const res = await request(app).post('/api/orders').send({});
      expect(res.statusCode).toEqual(401);
      expect(res.body.success).toBe(false);
    });
  });

  describe('Role-Based Access Control (RBAC)', () => {
    it('should deny customer from creating a restaurant', async () => {
      User.findById.mockResolvedValue({
        _id: 'customer_123',
        role: 'customer'
      });

      const res = await request(app)
        .post('/api/add-restaurant')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({ name: 'Pizza Palace' });

      expect(res.statusCode).toEqual(403);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('permission');
    });

    it('should deny customer from viewing all users list', async () => {
      User.findById.mockResolvedValue({
        _id: 'customer_123',
        role: 'customer'
      });

      const res = await request(app)
        .get('/api/View-all-users')
        .set('Authorization', `Bearer ${customerToken}`);

      expect(res.statusCode).toEqual(403);
    });

    it('should allow admin to view all users list', async () => {
      User.findById.mockResolvedValue({
        _id: 'admin_123',
        role: 'admin'
      });
      User.find.mockImplementation(() => ({
        select: jest.fn().mockResolvedValue([{ name: 'User A' }])
      }));

      const res = await request(app)
        .get('/api/View-all-users')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.statusCode).toEqual(200);
    });
  });

  describe('Insecure Direct Object Reference (IDOR) Hardening', () => {
    it('should prevent User A from viewing User B profile data', async () => {
      User.findById.mockImplementation((id) => {
        if (id === 'customer_123') {
          return Promise.resolve({ _id: 'customer_123', role: 'customer' });
        }
        // When checking req.params.id (customer_456) inside router
        return Promise.resolve({
          _id: 'customer_456',
          role: 'customer',
          select: jest.fn().mockResolvedValue({ _id: 'customer_456', role: 'customer' })
        });
      });

      const res = await request(app)
        .get('/api/users/customer_456')
        .set('Authorization', `Bearer ${customerToken}`);

      expect(res.statusCode).toEqual(403);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('Access Denied');
    });

    it('should allow User A to view their own profile data', async () => {
      User.findById.mockImplementation((id) => {
        if (id === 'customer_123') {
          // Double-chain mock for .select()
          const mockUser = {
            _id: 'customer_123',
            role: 'customer'
          };
          return {
            select: jest.fn().mockResolvedValue(mockUser)
          };
        }
        return null;
      });

      const res = await request(app)
        .get('/api/users/customer_123')
        .set('Authorization', `Bearer ${customerToken}`);

      expect(res.statusCode).toEqual(200);
    });

    it('should prevent User A from viewing User B orders', async () => {
      User.findById.mockResolvedValue({
        _id: 'customer_123',
        role: 'customer'
      });

      const res = await request(app)
        .get('/api/orders/user/customer_456')
        .set('Authorization', `Bearer ${customerToken}`);

      expect(res.statusCode).toEqual(403);
    });

    it('should prevent User A from viewing User B single order details by id', async () => {
      User.findById.mockResolvedValue({
        _id: 'customer_123',
        role: 'customer'
      });

      Order.findById.mockResolvedValue({
        _id: 'order_789',
        userId: 'customer_456', // Belongs to user B
        status: 'Preparing'
      });

      const res = await request(app)
        .get('/api/order/60d21b499b1d8a23d83ad56e')
        .set('Authorization', `Bearer ${customerToken}`);

      expect(res.statusCode).toEqual(403);
    });
  });
});
