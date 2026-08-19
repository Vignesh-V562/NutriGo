const request = require('supertest');
const app = require('../app');
const Order = require('../models/Order');
const { validateTransition, OrderStatus } = require('../utils/orderStatusMachine');

jest.mock('../models/Order');

describe('Order Status & State Machine', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('State Machine validation rules', () => {
    it('should allow valid transition', () => {
      const res = validateTransition(OrderStatus.PROCESSING, OrderStatus.PREPARING);
      expect(res.isValid).toBe(true);
    });

    it('should reject invalid transition', () => {
      const res = validateTransition(OrderStatus.PROCESSING, OrderStatus.DELIVERED);
      expect(res.isValid).toBe(false);
      expect(res.message).toContain('Invalid status transition');
    });
  });

  describe('PATCH /api/orders/:orderId/status', () => {
    it('should update status on valid transition', async () => {
      const mockOrder = {
        _id: 'mock_order_id',
        status: OrderStatus.PROCESSING,
        save: jest.fn().mockResolvedValue(true)
      };

      Order.findById.mockResolvedValue(mockOrder);

      const response = await request(app)
        .patch('/api/orders/60d21b499b1d8a23d83ad56e/status')
        .send({ status: OrderStatus.PREPARING });

      expect(response.statusCode).toEqual(200);
      expect(response.body.success).toBe(true);
      expect(mockOrder.status).toBe(OrderStatus.PREPARING);
      expect(mockOrder.save).toHaveBeenCalled();
    });

    it('should fail with 400 Bad Request on invalid transition', async () => {
      const mockOrder = {
        _id: 'mock_order_id',
        status: OrderStatus.PROCESSING,
        save: jest.fn()
      };

      Order.findById.mockResolvedValue(mockOrder);

      const response = await request(app)
        .patch('/api/orders/60d21b499b1d8a23d83ad56e/status')
        .send({ status: OrderStatus.DELIVERED });

      expect(response.statusCode).toEqual(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Invalid status transition');
      expect(mockOrder.save).not.toHaveBeenCalled();
    });
  });
});
