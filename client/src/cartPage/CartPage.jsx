import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  FaMapMarkerAlt, FaSpinner, FaCheckCircle, FaExclamationCircle, 
  FaShoppingBag, FaTrashAlt, FaArrowLeft, FaChevronRight, FaShieldAlt, FaTruck 
} from 'react-icons/fa';
import './CartPage.css';
import { handlePayment } from '../utils/handlePayment';
import { useAuth } from '../Login/auth/AuthProvider';
import api from '../utils/api';
import '../Login/auth.css';

const CartPage = ({ cart, setCart, popularItems }) => {
  const { currentUser } = useAuth();
  const [deliveryInfo, setDeliveryInfo] = useState({
    name: '',
    address: '',
    city: '',
    state: '',
    zip: '',
    phone: ''
  });

  React.useEffect(() => {
    if (currentUser) {
      const primaryAddress = currentUser.addresses?.[0] || {};
      setDeliveryInfo({
        name: currentUser.name || '',
        address: primaryAddress.street || '',
        city: primaryAddress.city || '',
        state: primaryAddress.state || '',
        zip: primaryAddress.pincode || '',
        phone: currentUser.phone || ''
      });
    }
  }, [currentUser]);

  const navigate = useNavigate();

  const [isEditing, setIsEditing] = useState(false);
  const [isDeliveryPage, setIsDeliveryPage] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [fetchingLocation, setFetchingLocation] = useState(false);
  const [toast, setToast] = useState({ show: false, message: '', type: 'error' });

  const triggerToast = (message, type = 'error') => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast(prev => ({ ...prev, show: false }));
    }, 4000);
  };

  const fetchCurrentLocation = () => {
    if (!navigator.geolocation) {
      triggerToast("Geolocation is not supported by your browser.", "error");
      return;
    }
    setFetchingLocation(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
          );
          if (response.ok) {
            const data = await response.json();
            const addressDetails = data.address || {};
            
            const road = addressDetails.road || addressDetails.suburb || '';
            const house = addressDetails.house_number || '';
            const neighbourhood = addressDetails.neighbourhood || '';
            const streetAddress = [house, road, neighbourhood].filter(Boolean).join(', ') || data.display_name.split(',').slice(0, 3).join(',');

            const city = addressDetails.city || addressDetails.town || addressDetails.village || '';
            const state = addressDetails.state || '';
            const zip = addressDetails.postcode || '';
            
            setDeliveryInfo(prev => ({
              ...prev,
              address: streetAddress || data.display_name,
              city: city,
              state: state,
              zip: zip
            }));
            triggerToast("Location detected successfully!", "success");
          } else {
            triggerToast("Could not retrieve address from coordinates.", "error");
          }
        } catch (err) {
          console.error("Reverse geocoding error:", err);
          triggerToast("Failed to resolve address location.", "error");
        } finally {
          setFetchingLocation(false);
        }
      },
      (error) => {
        console.error("Geolocation error:", error);
        triggerToast("Failed to get geolocation coordinates.", "error");
        setFetchingLocation(false);
      }
    );
  };

  const handleSaveAddress = (e) => {
    e.preventDefault();
    if (!deliveryInfo.name?.trim()) {
      triggerToast("Name is required.", "error");
      return;
    }
    if (!deliveryInfo.phone?.trim()) {
      triggerToast("Phone number is required.", "error");
      return;
    }
    if (!deliveryInfo.address?.trim()) {
      triggerToast("Address is required.", "error");
      return;
    }
    if (!deliveryInfo.city?.trim()) {
      triggerToast("City is required.", "error");
      return;
    }
    if (!deliveryInfo.state?.trim()) {
      triggerToast("State is required.", "error");
      return;
    }
    if (!deliveryInfo.zip?.trim()) {
      triggerToast("ZIP Code is required.", "error");
      return;
    }

    const phoneRegex = /^[0-9+\-\s()]{8,15}$/;
    if (!phoneRegex.test(deliveryInfo.phone)) {
      triggerToast("Please enter a valid phone number.", "error");
      return;
    }

    setIsEditing(false);
    triggerToast("Address updated successfully!", "success");
  };

  const calculateTotal = () => {
    return Object.entries(cart).reduce((total, [itemId, quantity]) => {
      const item = popularItems.find(i => i._id === itemId);
      return total + (item ? item.price * quantity : 0);
    }, 0);
  };

  const removeFromCart = (itemId) => {
    const newCart = { ...cart };
    delete newCart[itemId];
    setCart(newCart);
    triggerToast("Item removed from cart", "success");
  };

  const handleQuantityChange = (itemId, newQuantity) => {
    if (newQuantity < 1) {
      removeFromCart(itemId);
      return;
    }
    setCart(prev => ({
      ...prev,
      [itemId]: newQuantity
    }));
  };

  const proceedToDelivery = () => {
    if (!currentUser) {
      triggerToast("Please log in to proceed to checkout.", "error");
      setTimeout(() => navigate('/login'), 1500);
      return;
    }
    setIsDeliveryPage(true);
  };

  const handleDeliveryChange = (e) => {
    const { name, value } = e.target;
    setDeliveryInfo(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const initiatePaymentFlow = async () => {
    if (
      !deliveryInfo.name?.trim() ||
      !deliveryInfo.phone?.trim() ||
      !deliveryInfo.address?.trim() ||
      !deliveryInfo.city?.trim() ||
      !deliveryInfo.state?.trim() ||
      !deliveryInfo.zip?.trim()
    ) {
      triggerToast("Please complete all delivery address fields before checking out.", "error");
      setIsEditing(true);
      return;
    }

    const phoneRegex = /^[0-9+\-\s()]{8,15}$/;
    if (!phoneRegex.test(deliveryInfo.phone)) {
      triggerToast("Please enter a valid phone number.", "error");
      setIsEditing(true);
      return;
    }

    const expectedTotal = calculateTotal() + 49;
    const firstCartItemId = Object.keys(cart)[0];
    const firstItem = popularItems.find(i => i._id === firstCartItemId);

    const newOrder = {
      userId: currentUser?.userId || currentUser?._id,
      restaurantId: firstItem?.restaurantId,
      items: Object.entries(cart).map(([itemId, quantity]) => {
        const item = popularItems.find(i => i._id === itemId);
        return {
          foodItemId: item._id,
          name: item.name,
          price: item.price,
          quantity,
          image: item.imageUrl
        };
      }),
      deliveryInfo,
      total: expectedTotal
    };

    try {
      const res = await api.post('/orders', newOrder, {
        headers: {
          'Idempotency-Key': `idemp-${currentUser?.userId || currentUser?._id || 'guest'}-${Date.now()}`
        }
      });

      const { razorpayOrder } = res.data;

      await handlePayment({
        razorpayOrderId: razorpayOrder.id,
        amount: razorpayOrder.amount,
        userInfo: deliveryInfo,
        onSuccess: async (paymentResponse) => {
          try {
            const verifyRes = await api.post('/payment/verify', {
              razorpay_order_id: paymentResponse.razorpay_order_id,
              razorpay_payment_id: paymentResponse.razorpay_payment_id,
              razorpay_signature: paymentResponse.razorpay_signature,
            });

            if (verifyRes.data.success) {
              setOrderSuccess(true);
              setCart({});
              setTimeout(() => {
                setIsDeliveryPage(false);
                navigate('/orders');
              }, 3000);
            } else {
              triggerToast('Payment received but verification failed. Contact support.', 'error');
            }
          } catch (verifyErr) {
            console.error('Payment verification error:', verifyErr);
            triggerToast('Server verification error. Contact support.', 'error');
          }
        },
        onFailure: (err) => {
          console.error('Payment failure:', err);
          triggerToast("Payment was cancelled or failed. Please try again.", "error");
        }
      });
    } catch (err) {
      console.error("Failed to place order:", err.message);
      triggerToast("Order Failed: " + (err.response?.data?.message || err.message), "error");
    }
  };

  const createConfetti = () => {
    const colors = ['#10b981', '#0984e3', '#fdcb6e', '#e17055', '#6c5ce7'];
    return Array(30).fill().map((_, i) => (
      <div
        key={i}
        className="confetti"
        style={{
          left: `${Math.random() * 100}vw`,
          bottom: '-10px',
          backgroundColor: colors[Math.floor(Math.random() * colors.length)],
          animationDelay: `${i * 0.1}s`,
          position: 'fixed',
          zIndex: 9999
        }}
      />
    ));
  };

  if (orderSuccess) {
    return (
      <div className="cart-page">
        <div className="order-success-card">
          <svg className="checkmark" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 52">
            <circle className="checkmark__circle" cx="26" cy="26" r="25" fill="none" />
            <path className="checkmark__check" fill="none" d="M14.1 27.2l7.1 7.2 16.7-16.8" />
          </svg>
          <h2>Order Placed Successfully! 🎉</h2>
          <p>Your meal is being prepared by top chefs and will be delivered shortly.</p>
          <Link to="/orders" className="view-orders-btn">
            Track Order Progress <FaChevronRight style={{ fontSize: '0.8rem' }} />
          </Link>
          {createConfetti()}
        </div>
      </div>
    );
  }

  if (isDeliveryPage) {
    return (
      <div className="cart-page">
        
        {/* Step Checkout Header */}
        <div className="checkout-step-header">
          <button className="back-btn-pill" onClick={() => setIsDeliveryPage(false)}>
            <FaArrowLeft /> Back to Cart
          </button>
          <div className="checkout-title-block">
            <h1>Delivery & Checkout</h1>
            <span className="step-pill">Step 2 of 2</span>
          </div>
        </div>

        <div className="cart-main-grid">
          
          {/* Left Column: Address Card */}
          <div className="delivery-details-card">
            <div className="card-header-bar">
              <h3><FaMapMarkerAlt className="header-icon-red" /> Delivery Information</h3>
              {!isEditing && (
                <button className="edit-address-btn" onClick={() => setIsEditing(true)}>
                  Edit Address
                </button>
              )}
            </div>

            {isEditing ? (
              <form className="delivery-form-grid" onSubmit={handleSaveAddress}>
                
                <button
                  type="button"
                  className="detect-location-btn"
                  onClick={fetchCurrentLocation}
                  disabled={fetchingLocation}
                >
                  {fetchingLocation ? (
                    <FaSpinner className="spin-icon" />
                  ) : (
                    <FaMapMarkerAlt />
                  )}
                  {fetchingLocation ? 'Detecting Location...' : 'Auto-Detect Current GPS Location'}
                </button>

                <div className="form-field">
                  <label>Recipient Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={deliveryInfo.name}
                    onChange={handleDeliveryChange}
                    required
                    placeholder="Enter full name"
                  />
                </div>

                <div className="form-field">
                  <label>Phone Number *</label>
                  <input
                    type="tel"
                    name="phone"
                    value={deliveryInfo.phone}
                    onChange={handleDeliveryChange}
                    required
                    placeholder="Enter 10-digit mobile number"
                  />
                </div>

                <div className="form-field full-width">
                  <label>Street Address / House No. *</label>
                  <input
                    type="text"
                    name="address"
                    value={deliveryInfo.address}
                    onChange={handleDeliveryChange}
                    required
                    placeholder="Flat, House no., Building, Street area"
                  />
                </div>

                <div className="form-field">
                  <label>City *</label>
                  <input
                    type="text"
                    name="city"
                    value={deliveryInfo.city}
                    onChange={handleDeliveryChange}
                    required
                    placeholder="City"
                  />
                </div>

                <div className="form-field">
                  <label>State *</label>
                  <input
                    type="text"
                    name="state"
                    value={deliveryInfo.state}
                    onChange={handleDeliveryChange}
                    required
                    placeholder="State"
                  />
                </div>

                <div className="form-field">
                  <label>ZIP / Pin Code *</label>
                  <input
                    type="text"
                    name="zip"
                    value={deliveryInfo.zip}
                    onChange={handleDeliveryChange}
                    required
                    placeholder="600001"
                  />
                </div>

                <div className="form-actions-row">
                  <button type="submit" className="save-addr-btn">Save Address</button>
                  <button type="button" className="cancel-addr-btn" onClick={() => setIsEditing(false)}>Cancel</button>
                </div>

              </form>
            ) : (
              <div className="address-preview-box">
                {deliveryInfo.name && <p className="preview-name">{deliveryInfo.name}</p>}
                <p className="preview-address">{deliveryInfo.address || 'No address saved — click Edit to add one'}</p>
                {(deliveryInfo.city || deliveryInfo.state || deliveryInfo.zip) && (
                  <p className="preview-city">
                    {[deliveryInfo.city, deliveryInfo.state, deliveryInfo.zip].filter(Boolean).join(', ')}
                  </p>
                )}
                {deliveryInfo.phone && <p className="preview-phone">📱 {deliveryInfo.phone}</p>}
              </div>
            )}
          </div>

          {/* Right Column: Order Summary & Pay */}
          <div className="checkout-summary-card">
            <h3>Payment & Summary</h3>
            
            <div className="summary-list">
              <div className="summary-item">
                <span>Items Subtotal</span>
                <span>₹{calculateTotal().toFixed(2)}</span>
              </div>
              <div className="summary-item">
                <span>Delivery & Handling</span>
                <span className="fee-tag">₹49.00</span>
              </div>
              <div className="summary-divider"></div>
              <div className="summary-item final-total">
                <span>Total Amount</span>
                <span className="total-val">₹{(calculateTotal() + 49).toFixed(2)}</span>
              </div>
            </div>

            <button
              className="pay-now-primary-btn"
              onClick={initiatePaymentFlow}
            >
              Pay ₹{(calculateTotal() + 49).toFixed(2)} Securely Now
            </button>

            <div className="security-trust-badge">
              <FaShieldAlt className="shield-icon" /> 256-bit Encrypted SSL Payment
            </div>
          </div>

        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="cart-header-title">
        <h1>Your Meal Cart</h1>
        <p className="cart-subtitle">Review items, adjust quantities, and proceed to checkout</p>
      </div>

      {Object.keys(cart).length === 0 ? (
        <div className="empty-cart-card">
          <div className="empty-cart-icon-box">
            <FaShoppingBag />
          </div>
          <h3>Your Healthy Meal Cart is Empty</h3>
          <p>Explore top nutritionist-approved meals and partner outlets near you!</p>
          <Link to="/restaurants" className="explore-outlets-btn">
            Browse Restaurants <FaChevronRight style={{ fontSize: '0.8rem' }} />
          </Link>
        </div>
      ) : (
        <div className="cart-main-grid">
          
          {/* Left Column: Cart Items List */}
          <div className="cart-items-wrapper">
            <div className="cart-items-card">
              <div className="items-card-header">
                <h3>Selected Items ({Object.values(cart).reduce((a, b) => a + b, 0)})</h3>
              </div>

              <div className="cart-items-list">
                {Object.entries(cart).map(([itemId, quantity]) => {
                  const item = popularItems.find(i => i._id === itemId);
                  if (!item) return null;

                  return (
                    <div key={itemId} className="cart-item-row">
                      <img src={item.imageUrl} alt={item.name} className="cart-item-img" />
                      
                      <div className="cart-item-info">
                        <h4 className="cart-item-name">{item.name}</h4>
                        <span className="cart-item-price-unit">₹{item.price.toFixed(2)} per unit</span>
                      </div>

                      <div className="cart-qty-stepper">
                        <button className="qty-btn" onClick={() => handleQuantityChange(itemId, quantity - 1)}>−</button>
                        <span className="qty-val">{quantity}</span>
                        <button className="qty-btn" onClick={() => handleQuantityChange(itemId, quantity + 1)}>+</button>
                      </div>

                      <div className="cart-item-subtotal">
                        ₹{(item.price * quantity).toFixed(2)}
                      </div>

                      <button 
                        className="delete-item-btn" 
                        onClick={() => removeFromCart(itemId)} 
                        title="Remove item"
                      >
                        <FaTrashAlt />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Sticky Summary Card */}
          <div className="cart-summary-wrapper">
            <div className="cart-summary-card">
              <h3>Order Summary</h3>
              
              <div className="summary-list">
                <div className="summary-item">
                  <span>Items Subtotal</span>
                  <span>₹{calculateTotal().toFixed(2)}</span>
                </div>
                <div className="summary-item">
                  <span>Delivery & Packing</span>
                  <span>₹49.00</span>
                </div>
                <div className="summary-divider"></div>
                <div className="summary-item final-total">
                  <span>Total Amount</span>
                  <span className="total-val">₹{(calculateTotal() + 49).toFixed(2)}</span>
                </div>
              </div>

              <button className="checkout-primary-btn" onClick={proceedToDelivery}>
                Proceed to Checkout <FaChevronRight style={{ fontSize: '0.85rem' }} />
              </button>

              <Link to="/restaurants" className="continue-shopping-link">
                + Add More Items
              </Link>

              <div className="delivery-promise-box">
                <FaTruck className="promise-icon" /> Guaranteed Fresh Express Delivery
              </div>
            </div>
          </div>

        </div>
      )}

      {toast.show && (
        <div className={`auth-toast auth-toast-${toast.type}`}>
          <span>{toast.type === 'success' ? <FaCheckCircle style={{ color: '#10b981' }} /> : <FaExclamationCircle style={{ color: '#ef4444' }} />}</span>
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
};

export default CartPage;