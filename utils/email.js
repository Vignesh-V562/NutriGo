const logger = require('./logger');

const sendWelcomeEmail = async (email, name) => {
  logger.info(`[Email Service] Welcome email SENT to: ${email} for user: ${name}`);
  return true;
};

const sendOrderConfirmation = async (email, order) => {
  logger.info(`[Email Service] Order confirmation email SENT to: ${email} for Order ID: ${order._id} (Total: ₹${order.total})`);
  return true;
};

const sendStatusUpdate = async (email, orderId, status) => {
  logger.info(`[Email Service] Order status update email SENT to: ${email} for Order ID: ${orderId} (New Status: ${status})`);
  return true;
};

module.exports = {
  sendWelcomeEmail,
  sendOrderConfirmation,
  sendStatusUpdate
};
