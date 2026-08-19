import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  FaBoxOpen, 
  FaUtensils, 
  FaTruck, 
  FaCheckCircle, 
  FaExclamationTriangle,
  FaArrowLeft,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaUser,
  FaReceipt,
  FaClock
} from 'react-icons/fa';
import socket from '../utils/socket';
import api from '../utils/api';
import './TrackOrder.css';

const statusSteps = ['Processing', 'Preparing', 'On the way', 'Delivered'];

export default function TrackOrder() {
  const { id: orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [simError, setSimError] = useState('');
  const [simLoading, setSimLoading] = useState(false);

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Processing': return <FaBoxOpen />;
      case 'Preparing': return <FaUtensils />;
      case 'On the way': return <FaTruck />;
      case 'Delivered': return <FaCheckCircle />;
      default: return <FaBoxOpen />;
    }
  };

  const getStatusMessage = (status) => {
    switch (status) {
      case 'Processing':
        return 'Order received! The restaurant has confirmed your order.';
      case 'Preparing':
        return 'Chef is preparing your delicious meal with fresh organic ingredients.';
      case 'On the way':
        return 'Delivery partner is picked up your order and is driving to your location!';
      case 'Delivered':
        return 'Order delivered successfully! Enjoy your delicious meal 🎉';
      default:
        return 'Order is being processed.';
    }
  };

  const getProgressPercentage = (status) => {
    const idx = statusSteps.indexOf(status);
    if (idx === -1) return 0;
    return (idx / (statusSteps.length - 1)) * 100;
  };

  useEffect(() => {
    // 1. Fetch initial order status
    const fetchOrder = async () => {
      try {
        const res = await api.get(`/order/${orderId}`);
        setOrder(res.data);
      } catch (err) {
        console.error(err);
        setError('Failed to load order details.');
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();

    // 2. Setup Socket Connection
    socket.connect();
    socket.emit('joinOrder', orderId);

    // Listen for real-time status updates
    socket.on('orderStatusUpdated', (data) => {
      if (data.orderId === orderId) {
        console.log('[Socket] Received status update:', data);
        setOrder(prev => prev ? { ...prev, status: data.status } : null);
        setSimError('');
      }
    });

    return () => {
      socket.off('orderStatusUpdated');
      socket.disconnect();
    };
  }, [orderId]);

  // Simulation handler to patch order status
  const handleSimulateStatus = async (targetStatus) => {
    setSimError('');
    setSimLoading(true);
    try {
      const res = await api.patch(`/orders/${orderId}/status`, { status: targetStatus });
      if (res.data.success) {
        setOrder(res.data.order);
      }
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to update status.';
      setSimError(errMsg);
    } finally {
      setSimLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="track-order-page">
        <div className="track-loading">
          <div className="spinner"></div>
          <p>Connecting to live order tracker...</p>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="track-order-page">
        <div className="track-error-container">
          <div className="track-error-card">
            <FaExclamationTriangle className="error-icon" />
            <h2>Order Not Found</h2>
            <p>{error || 'Unable to retrieve tracking details for this order.'}</p>
            <Link to="/orders" className="btn-back-orders">
              <FaArrowLeft /> Return to Your Orders
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const currentStepIndex = statusSteps.indexOf(order.status);
  const progressPercent = getProgressPercentage(order.status);

  return (
    <div className="track-order-page">
      
      {/* Top Header */}
      <div className="track-header">
        <div className="track-header-top-row">
          <Link to="/orders" className="back-link">
            <FaArrowLeft /> Back to Orders
          </Link>
          <div className="track-title-with-beacon">
            <h1 className="track-page-title">Live Order Tracking</h1>
            <span className="live-status-beacon">
              <span className="beacon-pulse"></span>
              Real-Time Socket Connected
            </span>
          </div>
        </div>
      </div>
      {/* Main Glassmorphic Track Card */}
      <div className="track-card">
        
        {/* Track Card Meta Header */}
        <div className="track-card-meta-header">
          <span className="order-id-tag-pill">
            Order Id #{order._id}
          </span>
          <span className="order-date-tag-pill">
            Date: {new Date(order.createdAt).toLocaleDateString('en-US', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          </span>
        </div>
        
        {/* Timeline Progress Bar */}
        <div className="live-timeline-wrapper">
          <div className="timeline-progress-track-bg">
            <div 
              className="timeline-progress-track-fill" 
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>

          <div className="live-timeline">
            {statusSteps.map((step, index) => {
              const isActive = index <= currentStepIndex;
              const isCurrent = index === currentStepIndex;

              return (
                <div 
                  key={step} 
                  className={`timeline-node ${isActive ? 'active' : ''} ${isCurrent ? 'current' : ''}`}
                >
                  <div className="node-icon-wrapper">
                    {getStatusIcon(step)}
                  </div>
                  <div className="node-label">
                    <h4>{step}</h4>
                    <span className="node-state-text">
                      {isCurrent ? 'Active Now' : isActive ? 'Completed' : 'Pending'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Live Status Message Banner */}
        <div className="status-message-banner">
          <div className="status-banner-icon">
            {getStatusIcon(order.status)}
          </div>
          <div className="status-banner-text">
            <h4>Current Stage: <span className="highlight-status">{order.status}</span></h4>
            <p>{getStatusMessage(order.status)}</p>
          </div>
        </div>

        {/* Details Grid: Address & Items */}
        <div className="track-details-grid">
          
          {/* Section 1: Delivery Address */}
          <div className="track-info-section">
            <h3 className="track-heading-title">
              <FaMapMarkerAlt className="title-icon icon-red" /> Delivery Information
            </h3>
            <div className="info-card-inner">
              <p className="recipient-name"><FaUser className="inner-icon" /> {order.deliveryInfo?.name}</p>
              <p className="delivery-address"><FaMapMarkerAlt className="inner-icon" /> {order.deliveryInfo?.address}, {order.deliveryInfo?.city}</p>
              {order.deliveryInfo?.phone && (
                <p className="delivery-phone"><FaPhoneAlt className="inner-icon" /> {order.deliveryInfo?.phone}</p>
              )}
            </div>
          </div>

          {/* Section 2: Items Summary */}
          <div className="track-info-section">
            <h3 className="track-heading-title">
              <FaReceipt className="title-icon icon-green" /> Order Items Summary
            </h3>
            <div className="info-card-inner">
              <div className="track-items-list">
                {order.items.map((item, idx) => (
                  <div key={idx} className="track-item-row">
                    <div className="item-name-qty">
                      {item.image && <img src={item.image} alt={item.name} className="item-mini-thumb" />}
                      <span className="item-title-text">{item.name}</span>
                      <span className="item-qty-tag">x{item.quantity}</span>
                    </div>
                    <span className="item-price-text">₹{(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="track-total-row">
                <span>Total Amount Paid:</span>
                <span className="total-price-val">₹{order.total?.toFixed(2)}</span>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* Interactive Demo Simulator Panel */}
      <div className="simulator-panel">
        <div className="simulator-header">
          <h3>Order Status Simulator (Demo)</h3>
          <p>Simulate status state transitions in real time.</p>
        </div>

        {simError && <div className="simulator-alert error">{simError}</div>}

        <div className="simulator-actions">
          <div className="simulator-buttons">
            {statusSteps.map((step) => {
              const isActiveStep = order.status === step;
              return (
                <button
                  key={step}
                  onClick={() => handleSimulateStatus(step)}
                  className={`sim-btn ${isActiveStep ? 'active-step' : ''}`}
                  disabled={isActiveStep || simLoading}
                >
                  Set Stage: "{step}"
                </button>
              );
            })}
          </div>
        </div>
      </div>

    </div>
  );
}
