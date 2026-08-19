const { addNotificationJob } = require('../utils/queue');
const emailService = require('../utils/email');

jest.mock('../utils/email');

describe('Background Jobs Queue & Notifications Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should process welcomeEmail job inline and trigger sendWelcomeEmail', async () => {
    emailService.sendWelcomeEmail.mockResolvedValue(true);

    await addNotificationJob('welcomeEmail', { email: 'test@example.com', name: 'John Doe' });

    expect(emailService.sendWelcomeEmail).toHaveBeenCalledWith('test@example.com', 'John Doe');
  });

  it('should process orderConfirmation job inline and trigger sendOrderConfirmation', async () => {
    emailService.sendOrderConfirmation.mockResolvedValue(true);
    
    const mockOrder = { _id: 'order_123', total: 500 };
    await addNotificationJob('orderConfirmation', { email: 'test@example.com', order: mockOrder });

    expect(emailService.sendOrderConfirmation).toHaveBeenCalledWith('test@example.com', mockOrder);
  });

  it('should process orderStatusUpdate job inline and trigger sendStatusUpdate', async () => {
    emailService.sendStatusUpdate.mockResolvedValue(true);

    await addNotificationJob('orderStatusUpdate', { email: 'test@example.com', orderId: 'order_456', status: 'On the way' });

    expect(emailService.sendStatusUpdate).toHaveBeenCalledWith('test@example.com', 'order_456', 'On the way');
  });
});
