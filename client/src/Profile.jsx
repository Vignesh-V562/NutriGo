import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from './Login/auth/AuthProvider';
import AdminDashboard from './ADMIN/AdminDashboard';
import RestaurantAdminDashboard from './Res-Admin/RestaurantAdminDashboard';
import api from './utils/api';
import { 
  FaUser, 
  FaEnvelope, 
  FaPhone, 
  FaMapMarkerAlt, 
  FaShoppingBag, 
  FaHeart, 
  FaEdit, 
  FaSignOutAlt, 
  FaCheckCircle, 
  FaShieldAlt,
  FaArrowRight,
  FaCamera
} from 'react-icons/fa';

const Profile = ({ userType, userName }) => {
  const navigate = useNavigate();
  const { currentUser, logout, refreshUser } = useAuth();
  const [dbUser, setDbUser] = useState(currentUser);
  const [ordersCount, setOrdersCount] = useState(0);
  const [loadingOrders, setLoadingOrders] = useState(false);

  // Fetch full live user document from MongoDB
  useEffect(() => {
    const fetchLiveUser = async () => {
      const email = currentUser?.email;
      if (email) {
        try {
          const res = await api.get(`/users/get-user-type?email=${email}`);
          if (res.data?.user) {
            setDbUser(res.data.user);
          }
        } catch (err) {
          console.error("Error fetching live user data:", err);
        }
      }
    };
    fetchLiveUser();
    refreshUser();
  }, [currentUser?.email]);

  const profileData = dbUser || currentUser;
  const effectiveUserType = profileData?.role || userType;
  const effectiveUserName = profileData?.name || userName || 'User';

  useEffect(() => {
    if (!currentUser && (!userType || !userName)) {
      const timer = setTimeout(() => navigate('/login'), 2000);
      return () => clearTimeout(timer);
    }
  }, [currentUser, userType, userName, navigate]);

  useEffect(() => {
    if (effectiveUserType === 'admin') {
      navigate('/admin');
    } else if (effectiveUserType === 'restaurantOwner') {
      navigate('/restaurant-admin');
    }
  }, [effectiveUserType, navigate]);

  // Fetch orders count for customer
  useEffect(() => {
    const fetchUserOrders = async () => {
      const userId = profileData?._id || profileData?.userId || currentUser?._id;
      if (userId) {
        setLoadingOrders(true);
        try {
          const res = await api.get(`/orders/user/${userId}`);
          if (Array.isArray(res.data)) {
            setOrdersCount(res.data.length);
          }
        } catch (err) {
          console.error("Error loading user orders count:", err);
        } finally {
          setLoadingOrders(false);
        }
      }
    };
    fetchUserOrders();
  }, [profileData]);

  if (!currentUser && (!userType || !userName)) {
    return (
      <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ color: '#ef4444', fontSize: '1.1rem', fontWeight: '600' }}>
          Session expired. Redirecting to login...
        </p>
      </div>
    );
  }

  // Admin View
  if (effectiveUserType === 'admin') {
    return <AdminDashboard />;
  }

  // Restaurant Owner View
  if (effectiveUserType === 'restaurantOwner') {
    return <RestaurantAdminDashboard />;
  }

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (err) {
      console.error("Logout error:", err);
    }
  };

  const addresses = profileData?.addresses || [];
  const primaryAddress = addresses[0];

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
      padding: '100px 1rem 3rem'
    }}>
      <div style={{ maxWidth: '1000px', margin: '0 auto' }}>

        {/* ── PROFILE HERO HEADER ── */}
        <div style={{
          background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
          borderRadius: '20px',
          padding: '2.5rem 2rem',
          color: 'white',
          boxShadow: '0 10px 30px rgba(16, 185, 129, 0.2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1.5rem',
          marginBottom: '2rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <div style={{ position: 'relative' }}>
              {profileData?.profileImage ? (
                <img
                  src={profileData.profileImage}
                  alt={effectiveUserName}
                  style={{
                    width: '90px',
                    height: '90px',
                    borderRadius: '50%',
                    objectFit: 'cover',
                    border: '4px solid rgba(255,255,255,0.8)',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
                  }}
                />
              ) : (
                <div style={{
                  width: '90px',
                  height: '90px',
                  borderRadius: '50%',
                  background: 'rgba(255,255,255,0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '4px solid rgba(255,255,255,0.8)'
                }}>
                  <FaUser style={{ fontSize: '2.5rem', color: 'white' }} />
                </div>
              )}
              <button
                onClick={() => navigate('/profile-info')}
                title="Edit avatar & profile"
                style={{
                  position: 'absolute',
                  bottom: '2px',
                  right: '2px',
                  width: '28px',
                  height: '28px',
                  background: '#10b981',
                  color: 'white',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '2px solid white',
                  cursor: 'pointer',
                  fontSize: '0.75rem',
                  boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
                  transition: 'transform 0.2s, background 0.2s',
                  padding: 0
                }}
              >
                <FaCamera />
              </button>
            </div>

            <div>
              <h1 style={{ margin: 0, fontSize: '1.8rem', fontWeight: '800' }}>
                {effectiveUserName}
              </h1>
              <p style={{ margin: '4px 0 0', opacity: 0.9, fontSize: '0.95rem' }}>
                {currentUser?.email}
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '10px' }}>
                <span style={{
                  background: 'rgba(255, 255, 255, 0.25)',
                  backdropFilter: 'blur(4px)',
                  padding: '3px 10px',
                  borderRadius: '6px',
                  fontSize: '0.75rem',
                  fontWeight: '700',
                  letterSpacing: '0.5px',
                  textTransform: 'uppercase'
                }}>
                  Customer Account
                </span>
              </div>
            </div>
          </div>

          {/* Header Action Buttons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <button
              onClick={() => navigate('/profile-info')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                background: 'white',
                color: '#059669',
                border: 'none',
                padding: '10px 20px',
                borderRadius: '12px',
                fontWeight: '700',
                fontSize: '0.9rem',
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                transition: 'transform 0.2s, background 0.2s'
              }}
            >
              <FaEdit /> Edit Profile
            </button>
            <button
              onClick={handleLogout}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                background: 'rgba(255,255,255,0.15)',
                color: 'white',
                border: '1.5px solid rgba(255,255,255,0.55)',
                padding: '10px 18px',
                borderRadius: '12px',
                fontWeight: '700',
                fontSize: '0.9rem',
                cursor: 'pointer',
                backdropFilter: 'blur(8px)',
                transition: 'background 0.2s'
              }}
            >
              <FaSignOutAlt /> Log Out
            </button>
          </div>
        </div>

        {/* ── QUICK STATS ── */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '1.25rem',
          marginBottom: '2rem'
        }}>
          {/* Orders Stat */}
          <div 
            onClick={() => navigate('/orders')}
            style={{
              background: 'white',
              borderRadius: '16px',
              padding: '1.25rem 1.5rem',
              boxShadow: '0 4px 15px rgba(0,0,0,0.03)',
              border: '1px solid #e2e8f0',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              transition: 'transform 0.2s, box-shadow 0.2s'
            }}
          >
            <div>
              <p style={{ margin: 0, color: '#64748b', fontSize: '0.85rem', fontWeight: '600', textTransform: 'uppercase' }}>Total Orders</p>
              <h3 style={{ margin: '6px 0 0', fontSize: '1.8rem', fontWeight: '800', color: '#0f172a' }}>
                {loadingOrders ? '...' : ordersCount}
              </h3>
            </div>
            <div style={{ background: '#ecfdf5', padding: '14px', borderRadius: '12px', color: '#10b981' }}>
              <FaShoppingBag style={{ fontSize: '1.4rem' }} />
            </div>
          </div>

          {/* Addresses Stat */}
          <div 
            onClick={() => navigate('/profile-info')}
            style={{
              background: 'white',
              borderRadius: '16px',
              padding: '1.25rem 1.5rem',
              boxShadow: '0 4px 15px rgba(0,0,0,0.03)',
              border: '1px solid #e2e8f0',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              transition: 'transform 0.2s, box-shadow 0.2s'
            }}
          >
            <div>
              <p style={{ margin: 0, color: '#64748b', fontSize: '0.85rem', fontWeight: '600', textTransform: 'uppercase' }}>Saved Addresses</p>
              <h3 style={{ margin: '6px 0 0', fontSize: '1.8rem', fontWeight: '800', color: '#0f172a' }}>
                {addresses.length}
              </h3>
            </div>
            <div style={{ background: '#f0f9ff', padding: '14px', borderRadius: '12px', color: '#0284c7' }}>
              <FaMapMarkerAlt style={{ fontSize: '1.4rem' }} />
            </div>
          </div>

          {/* Favorites Link Card */}
          <div 
            onClick={() => navigate('/favorites')}
            style={{
              background: 'white',
              borderRadius: '16px',
              padding: '1.25rem 1.5rem',
              boxShadow: '0 4px 15px rgba(0,0,0,0.03)',
              border: '1px solid #e2e8f0',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              transition: 'transform 0.2s, box-shadow 0.2s'
            }}
          >
            <div>
              <p style={{ margin: 0, color: '#64748b', fontSize: '0.85rem', fontWeight: '600', textTransform: 'uppercase' }}>Favorites</p>
              <h3 style={{ margin: '6px 0 0', fontSize: '1.1rem', fontWeight: '700', color: '#ef4444', display: 'flex', alignItems: 'center', gap: '6px' }}>
                View Items <FaArrowRight style={{ fontSize: '0.85rem' }} />
              </h3>
            </div>
            <div style={{ background: '#fef2f2', padding: '14px', borderRadius: '12px', color: '#ef4444' }}>
              <FaHeart style={{ fontSize: '1.4rem' }} />
            </div>
          </div>
        </div>

        {/* ── TWO COLUMN DETAILS SECTION ── */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '1.5rem'
        }}>

          {/* Left Column: Account & Contact Details */}
          <div style={{
            background: 'white',
            borderRadius: '16px',
            padding: '1.5rem',
            boxShadow: '0 4px 15px rgba(0,0,0,0.03)',
            border: '1px solid #e2e8f0'
          }}>
            <h3 style={{ margin: '0 0 1.25rem', fontSize: '1.1rem', fontWeight: '700', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FaShieldAlt style={{ color: '#10b981' }} /> Personal Details
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
              <div>
                <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: '600', textTransform: 'uppercase' }}>Full Name</span>
                <p style={{ margin: '2px 0 0', fontSize: '1rem', fontWeight: '600', color: '#334155', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <FaUser style={{ color: '#94a3b8', fontSize: '0.9rem' }} /> {effectiveUserName}
                </p>
              </div>

              <div>
                <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: '600', textTransform: 'uppercase' }}>Email Address</span>
                <p style={{ margin: '2px 0 0', fontSize: '1rem', fontWeight: '600', color: '#334155', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <FaEnvelope style={{ color: '#94a3b8', fontSize: '0.9rem' }} /> {profileData?.email || 'N/A'}
                </p>
              </div>

              <div>
                <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: '600', textTransform: 'uppercase' }}>Phone Number</span>
                <p style={{ margin: '2px 0 0', fontSize: '1rem', fontWeight: '600', color: '#334155', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <FaPhone style={{ color: '#94a3b8', fontSize: '0.9rem' }} /> {profileData?.phone && profileData.phone !== '0000000000' ? profileData.phone : 'Not specified'}
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Delivery Addresses */}
          <div style={{
            background: 'white',
            borderRadius: '16px',
            padding: '1.5rem',
            boxShadow: '0 4px 15px rgba(0,0,0,0.03)',
            border: '1px solid #e2e8f0',
            display: 'flex',
            flexDirection: 'column'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '700', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FaMapMarkerAlt style={{ color: '#10b981' }} /> Delivery Addresses
              </h3>
              <button
                onClick={() => navigate('/profile-info')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#10b981',
                  fontWeight: '600',
                  fontSize: '0.85rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
              >
                <FaEdit /> Manage
              </button>
            </div>

            {addresses.length === 0 ? (
              <div style={{
                background: '#f8fafc',
                borderRadius: '12px',
                padding: '1.5rem',
                textAlign: 'center',
                border: '1px dashed #cbd5e1',
                marginTop: 'auto',
                marginBottom: 'auto'
              }}>
                <FaMapMarkerAlt style={{ fontSize: '2rem', color: '#cbd5e1', marginBottom: '8px' }} />
                <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem' }}>No delivery address added yet.</p>
                <button
                  onClick={() => navigate('/profile-info')}
                  style={{
                    marginTop: '12px',
                    background: '#10b981',
                    color: 'white',
                    border: 'none',
                    padding: '8px 16px',
                    borderRadius: '8px',
                    fontWeight: '600',
                    fontSize: '0.85rem',
                    cursor: 'pointer'
                  }}
                >
                  Add Address Now
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {addresses.map((addr, idx) => (
                  <div key={idx} style={{
                    background: '#f8fafc',
                    borderRadius: '12px',
                    padding: '1rem',
                    border: '1px solid #e2e8f0'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                      <span style={{
                        background: '#10b981',
                        color: 'white',
                        padding: '2px 8px',
                        borderRadius: '6px',
                        fontSize: '0.72rem',
                        fontWeight: '700',
                        textTransform: 'uppercase'
                      }}>
                        {addr.label || `Address ${idx + 1}`}
                      </span>
                    </div>
                    <p style={{ margin: 0, fontSize: '0.9rem', color: '#334155', fontWeight: '500' }}>
                      {addr.street}
                    </p>
                    <p style={{ margin: '2px 0 0', fontSize: '0.82rem', color: '#64748b' }}>
                      {[addr.city, addr.state, addr.pincode].filter(Boolean).join(', ')}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>



      </div>
    </div>
  );
};

export default Profile;
