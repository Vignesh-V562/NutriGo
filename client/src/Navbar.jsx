import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import './assets/style/Homepage.css';
import { useAuth } from './Login/auth/AuthProvider';
import { FaUserCircle, FaHeart, FaShoppingCart, FaBars, FaTimes, FaBookmark } from 'react-icons/fa';
import { FiUser, FiSettings, FiLogOut, FiEdit3 } from 'react-icons/fi';

const Navbar = ({ userType, userName, cartCount = 0, favCount = 0 }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser, logout } = useAuth();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown and mobile menu on outside click or location change
  useEffect(() => {
    setMobileMenuOpen(false);
    setUserMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    setUserMenuOpen(false);
    setMobileMenuOpen(false);
    try {
      await logout();
      navigate('/login');
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  const handleNav = (path) => {
    setUserMenuOpen(false);
    setMobileMenuOpen(false);
    navigate(path);
  };

  const displayName = currentUser?.name || userName || 'User';

  return (
    <nav className="navbar">
      <div className="logo" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>NutriGo</div>

      {/* Desktop Links */}
      <div className="nav-links desktop-only">
        <Link to="/" className={location.pathname === '/' ? 'active-link' : ''}>Home</Link>
        <Link to="/restaurants" className={location.pathname === '/restaurants' || location.pathname === '/all-restaurants' ? 'active-link' : ''}>Browse Restaurants</Link>
        <Link to="/orders" className={location.pathname === '/orders' ? 'active-link' : ''}>My Orders</Link>
        <Link to="/about" className={location.pathname === '/about' ? 'active-link' : ''}>About Us</Link>
        <Link to="/contact" className={location.pathname === '/contact' ? 'active-link' : ''}>Contact Us</Link>
      </div>

      {/* Actions (Favorites, Cart, User Profile) */}
      <div className="nav-actions">
        {!currentUser ? (
          <button className="btn" onClick={() => navigate('/login')}>Sign in</button>
        ) : (
          <>
            <div className="nav-user-icon-container" ref={dropdownRef}>
              {currentUser?.profileImage ? (
                <img
                  src={currentUser.profileImage}
                  alt={displayName}
                  className="nav-user-avatar-btn"
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  style={{
                    width: '42px',
                    height: '42px',
                    borderRadius: '50%',
                    objectFit: 'cover',
                    cursor: 'pointer',
                    border: '2px solid white',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
                    display: 'block',
                    transition: 'transform 0.2s'
                  }}
                />
              ) : (
                <FaUserCircle
                  className="nav-user-icon-btn"
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  style={{ fontSize: '2.2rem', cursor: 'pointer' }}
                />
              )}

              {userMenuOpen && (
                <div className="nav-user-dropdown">

                  {/* User Header */}
                  <div className="nav-dropdown-user-header">
                    <div className="nav-dropdown-user-avatar">
                      {currentUser?.profileImage ? (
                        <img
                          src={currentUser.profileImage}
                          alt={displayName}
                          style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }}
                        />
                      ) : (
                        displayName.charAt(0).toUpperCase()
                      )}
                    </div>
                    <div className="nav-dropdown-user-info">
                      <p className="nav-dropdown-user-name">{displayName}</p>
                      <p className="nav-dropdown-user-email">{currentUser?.email}</p>
                    </div>
                  </div>

                  {/* Menu Items */}
                  <div className="nav-dropdown-menu">
                    <button className="nav-dropdown-item" onClick={() => handleNav('/Profile')}>
                      <span className="nav-dropdown-item-icon"><FiUser /></span>
                      My Profile
                    </button>
                    <button className="nav-dropdown-item" onClick={() => handleNav('/profile-info')}>
                      <span className="nav-dropdown-item-icon"><FiEdit3 /></span>
                      Edit Profile
                    </button>

                    <div className="nav-dropdown-divider" />

                    <button className="nav-dropdown-item logout-item" onClick={handleLogout}>
                      <span className="nav-dropdown-item-icon"><FiLogOut /></span>
                      Log Out
                    </button>
                  </div>
                </div>
              )}
            </div>
            <Link to="/favorites" className="heart-icon" title="Your Favorites" style={{ display: 'flex', alignItems: 'center', gap: '4px', textDecoration: 'none', padding: '6px' }}>
              <FaBookmark style={{ color: '#f59e0b', fontSize: '1.4rem' }} />
              <span className="fav-count">{favCount}</span>
            </Link>
          </>
        )}
        <Link to="/cart" className="cart-icon" title="Your Cart" style={{ display: 'flex', alignItems: 'center', gap: '4px', textDecoration: 'none', padding: '6px' }}>
          <FaShoppingCart style={{ color: 'white', fontSize: '1.4rem' }} />
          <span className="cart-count">{cartCount}</span>
        </Link>

        {/* Mobile Hamburger Button */}
        <button
          className="mobile-hamburger-btn"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle navigation menu"
        >
          {mobileMenuOpen ? <FaTimes /> : <FaBars />}
        </button>
      </div>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="mobile-nav-drawer">
          <Link to="/" onClick={() => setMobileMenuOpen(false)} className={location.pathname === '/' ? 'active-link' : ''}>Home</Link>
          <Link to="/restaurants" onClick={() => setMobileMenuOpen(false)} className={location.pathname === '/restaurants' || location.pathname === '/all-restaurants' ? 'active-link' : ''}>Browse Restaurants</Link>
          <Link to="/orders" onClick={() => setMobileMenuOpen(false)} className={location.pathname === '/orders' ? 'active-link' : ''}>My Orders</Link>
          <Link to="/about" onClick={() => setMobileMenuOpen(false)} className={location.pathname === '/about' ? 'active-link' : ''}>About Us</Link>
          <Link to="/contact" onClick={() => setMobileMenuOpen(false)} className={location.pathname === '/contact' ? 'active-link' : ''}>Contact Us</Link>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
