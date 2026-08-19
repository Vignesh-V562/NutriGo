const OrderStatus = {
  PROCESSING: 'Processing',
  PREPARING: 'Preparing',
  ON_THE_WAY: 'On the way',
  DELIVERED: 'Delivered'
};

const allowedTransitions = {
  [OrderStatus.PROCESSING]: [OrderStatus.PREPARING],
  [OrderStatus.PREPARING]: [OrderStatus.ON_THE_WAY],
  [OrderStatus.ON_THE_WAY]: [OrderStatus.DELIVERED],
  [OrderStatus.DELIVERED]: []
};

const validateTransition = (currentStatus, nextStatus) => {
  if (!Object.values(OrderStatus).includes(currentStatus)) {
    return { isValid: false, message: `Invalid current status: ${currentStatus}` };
  }
  if (!Object.values(OrderStatus).includes(nextStatus)) {
    return { isValid: false, message: `Invalid target status: ${nextStatus}` };
  }
  
  const allowed = allowedTransitions[currentStatus] || [];
  if (!allowed.includes(nextStatus)) {
    return { 
      isValid: false, 
      message: `Invalid status transition: Cannot transition from '${currentStatus}' to '${nextStatus}'. Allowed transitions: [${allowed.join(', ')}]` 
    };
  }
  
  return { isValid: true };
};

module.exports = {
  OrderStatus,
  validateTransition
};
