import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FaBoxOpen, FaUtensils, FaTruck, FaCheckCircle,
  FaStar, FaMapMarkerAlt, FaRedo, FaChevronRight, FaReceipt
} from 'react-icons/fa';
import { useAuth } from '../Login/auth/AuthProvider';
import api from '../utils/api';
import './OrdersPage.css';

const statusSteps = ['Processing', 'Preparing', 'On the way', 'Delivered'];

const OrdersPage = () => {
  const { currentUser } = useAuth();
  const [ordersList, setOrdersList] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchOrders = async () => {
      if (!currentUser) {
        setLoading(false);
        return;
      }
      try {
        const userId = currentUser.userId || currentUser._id;
        const res = await api.get(`/orders/user/${userId}`);
        setOrdersList(res.data);
      } catch (err) {
        console.error('Failed to load orders from MongoDB:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [currentUser]);

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Processing': return <FaBoxOpen />;
      case 'Preparing': return <FaUtensils />;
      case 'On the way': return <FaTruck />;
      case 'Delivered': return <FaCheckCircle />;
      default: return <FaBoxOpen />;
    }
  };

  const getProgressPercentage = (status) => {
    const idx = statusSteps.indexOf(status);
    if (idx === -1) return 0;
    return (idx / (statusSteps.length - 1)) * 100;
  };

  if (loading) {
    return (
      <div className="orders-page" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '65vh' }}>
        <div className="orders-loading-spinner">
          <div className="spinner"></div>
          <p>Loading your order history...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="orders-page">
      <div className="orders-header-container">
        <h1 className="orders-title">Your Orders</h1>
      </div>

      {ordersList.length === 0 ? (
        <div className="no-orders-card">
          <div className="no-orders-icon">
            <FaReceipt />
          </div>
          <h3>No Orders Placed Yet</h3>
          <p>Explore top restaurants and order your favorite healthy meals today!</p>
          <Link to="/" className="continue-shopping-btn">
            Browse Restaurants <FaChevronRight style={{ fontSize: '0.8rem' }} />
          </Link>
        </div>
      ) : (
        <div className="orders-list">
          {ordersList.map((order) => {
            const currentStepIdx = statusSteps.indexOf(order.status);
            const progressPercent = getProgressPercentage(order.status);

            return (
              <div key={order._id} className="order-card">
                
                {/* Top Meta Header Bar */}
                <div className="order-card-header">
                  <div className="order-id-group">
                    <span className="order-id-tag-pill">Order Id #{order._id}</span>
                  </div>
                  <div className="order-date-group">
                    <span className="order-date-tag-pill">
                      Date: {new Date(order.createdAt).toLocaleDateString('en-US', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </span>
                  </div>
                </div>

                {/* Timeline Progress Bar */}
                <div className="timeline-container">
                  <div className="timeline-track-background">
                    <div 
                      className="timeline-track-fill" 
                      style={{ width: `${progressPercent}%` }}
                    ></div>
                  </div>

                  <div className="timeline-steps-wrapper">
                    {statusSteps.map((step, i) => {
                      const isActive = currentStepIdx >= i;
                      const isCurrent = currentStepIdx === i;

                      return (
                        <div
                          key={step}
                          className={`timeline-step-node ${isActive ? 'active' : ''} ${isCurrent ? 'current' : ''}`}
                        >
                          <div className="node-icon-circle">
                            {getStatusIcon(step)}
                          </div>
                          <span className="node-label">{step}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Single Row: Items, Address, Price & Track Button */}
                <div className="order-bottom-single-row">
                  
                  {/* 1. Items List */}
                  <div className="order-items-flex-row">
                    {order.items.map((item, i) => (
                      <div key={i} className="order-item-chip-compact">
                        <img src={item.image} alt={item.name} className="item-thumb-compact" />
                        <div className="item-info-compact">
                          <span className="item-name-text">{item.name}</span>
                          <span className="item-qty-price-text">X{item.quantity} - ₹{item.price}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* 2. Address */}
                  <div className="address-line-single-row">
                    <FaMapMarkerAlt className="address-pin-icon" />
                    <span className="address-text-content" title={`${order.deliveryInfo?.address}, ${order.deliveryInfo?.city}`}>
                      {order.deliveryInfo?.address}, {order.deliveryInfo?.city}
                    </span>
                  </div>

                  {/* 3. Price (Rs) */}
                  <div className="order-final-price-single">
                    ₹{order.total?.toFixed(2)}
                  </div>

                  {/* 4. Track Action */}
                  <div className="order-action-btns-single">
                    <button 
                      className="track-order-btn-solid"
                      onClick={() => navigate(`/track-order/${order._id}`)}
                    >
                      Track Order <FaChevronRight style={{ fontSize: '0.75rem', marginLeft: '4px' }} />
                    </button>
                    {order.status === 'Delivered' && (
                      <>
                        <button
                          className="review-btn-compact"
                          onClick={() => navigate(`/review/${order._id}`)}
                        >
                          <FaStar /> Review
                        </button>
                        <button className="reorder-btn-compact">
                          <FaRedo /> Reorder
                        </button>
                      </>
                    )}
                  </div>

                </div>

              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default OrdersPage;
