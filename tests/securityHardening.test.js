const request = require('supertest');
const app = require('../app');
const User = require('../models/User');

jest.mock('../models/User');

describe('Security Hardening & Rate Limiting Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Helmet Security Headers', () => {
    it('should set security headers (e.g. X-Content-Type-Options, X-Frame-Options)', async () => {
      const res = await request(app).get('/api/restaurants');
      
      // Verify Helmet default headers are present
      expect(res.headers['x-content-type-options']).toEqual('nosniff');
      expect(res.headers['x-frame-options']).toEqual('SAMEORIGIN');
      expect(res.headers['strict-transport-security']).toBeDefined();
    });
  });

  describe('Authentication Endpoint Rate Limiter', () => {
    it('should allow requests up to the limit, then return 429 on breach', async () => {
      User.findOne.mockResolvedValue(null);

      // Make 10 requests (which is the max limit configured in authRoutes)
      for (let i = 0; i < 10; i++) {
        const res = await request(app)
          .post('/api/auth/login')
          .send({ email: 'test@example.com', password: 'password123' });
        
        // These requests should not return 429
        expect(res.statusCode).not.toEqual(429);
      }

      // The 11th request must trigger the rate limiter returning 429
      const breachRes = await request(app)
        .post('/api/auth/login')
        .send({ email: 'test@example.com', password: 'password123' });

      expect(breachRes.statusCode).toEqual(429);
      expect(breachRes.body.success).toBe(false);
      expect(breachRes.body.message).toContain('Too many authentication attempts');
    });
  });
});
