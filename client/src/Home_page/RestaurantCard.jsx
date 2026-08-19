import React, { useState } from 'react';
import { FaStar, FaHeart, FaRegHeart, FaMapMarkerAlt, FaClock, FaMotorcycle, FaTag, FaArrowRight } from 'react-icons/fa';

const RestaurantCard = ({ restaurant, isFavorite, toggleFavorite, onQuickView, highlightedName, highlightedAddress }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isHeartPopping, setIsHeartPopping] = useState(false);

  const deliveryTime = restaurant.deliveryTime || '25-35 min';
  const ratingVal = restaurant.rating ? restaurant.rating.toFixed(1) : '4.5';

  const handleFavClick = (e) => {
    e.stopPropagation();
    setIsHeartPopping(true);
    toggleFavorite(restaurant._id);
    setTimeout(() => setIsHeartPopping(false), 600);
  };

  return (
    <div
      className={`restaurant-card ${isHovered ? 'hovered' : ''}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={onQuickView}
      role="button"
      tabIndex={0}
      aria-label={`View ${restaurant.name} details`}
      style={{
        borderRadius: '16px',
        overflow: 'hidden',
        background: 'white',
        border: '1px solid #e2e8f0',
        boxShadow: isHovered ? '0 16px 36px rgba(0,0,0,0.12)' : '0 6px 20px rgba(0,0,0,0.05)',
        transition: 'transform 0.3s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        transform: isHovered ? 'translateY(-8px)' : 'translateY(0)',
        cursor: 'pointer',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        position: 'relative'
      }}
    >
      {/* Top Badges (High Contrast & Visible Delivery Time) */}
      <div style={{ position: 'absolute', top: '12px', left: '12px', zIndex: 3, display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
        {restaurant.rating >= 4.5 && (
          <span style={{
            background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
            color: 'white',
            padding: '4px 10px',
            borderRadius: '6px',
            fontSize: '0.75rem',
            fontWeight: '700',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            boxShadow: '0 4px 10px rgba(245,158,11,0.35)'
          }}>
            <FaStar /> Top Rated
          </span>
        )}
        <span style={{
          background: '#0f172a',
          color: '#38bdf8',
          border: '1px solid #1e293b',
          padding: '4px 10px',
          borderRadius: '6px',
          fontSize: '0.75rem',
          fontWeight: '700',
          display: 'flex',
          alignItems: 'center',
          gap: '5px',
          boxShadow: '0 4px 10px rgba(0,0,0,0.3)'
        }}>
          <FaMotorcycle style={{ color: '#10b981', fontSize: '0.88rem' }} /> {deliveryTime}
        </span>
      </div>

      {/* Favorite Heart Button with Pop Animation */}
      <button
        className={`like-btn ${isFavorite ? 'active' : ''} ${isHeartPopping ? 'heart-bounce' : ''}`}
        onClick={handleFavClick}
        aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
        style={{
          position: 'absolute',
          top: '12px',
          right: '12px',
          zIndex: 3,
          background: 'white',
          border: 'none',
          borderRadius: '50%',
          width: '36px',
          height: '36px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          boxShadow: isFavorite ? '0 4px 14px rgba(239, 68, 68, 0.35)' : '0 4px 12px rgba(0,0,0,0.15)',
          transform: isHeartPopping ? 'scale(1.35)' : 'scale(1)',
          transition: 'transform 0.25s cubic-bezier(0.175, 0.885, 0.32, 1.275), box-shadow 0.2s'
        }}
      >
        {isFavorite ? <FaHeart style={{ color: '#ef4444', fontSize: '1.1rem' }} /> : <FaRegHeart style={{ color: '#64748b', fontSize: '1.1rem' }} />}
      </button>

      {/* Restaurant Cover Image */}
      <div
        style={{
          width: '100%',
          height: '190px',
          backgroundImage: `url(${restaurant.images?.[0] || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600'})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          position: 'relative',
          transition: 'transform 0.4s ease',
          transform: isHovered ? 'scale(1.05)' : 'scale(1)'
        }}
      >
        {/* Dark bottom gradient */}
        <div style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(to top, rgba(0,0,0,0.6) 0%, transparent 60%)'
        }} />

        {/* Promo tag */}
        <div style={{
          position: 'absolute',
          bottom: '10px',
          left: '12px',
          color: 'white',
          fontSize: '0.78rem',
          fontWeight: '700',
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
          background: 'rgba(239, 68, 68, 0.95)',
          padding: '3px 8px',
          borderRadius: '6px'
        }}>
          <FaTag /> 50% OFF UP TO ₹100
        </div>
      </div>

      {/* Card Content */}
      <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', flex: 1, gap: '0.6rem' }}>
        {/* Name & Rating Row */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
          <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: '800', color: '#0f172a', lineHeight: 1.3 }}>
            {highlightedName || restaurant.name}
          </h3>
          <span style={{
            background: '#10b981',
            color: 'white',
            padding: '3px 8px',
            borderRadius: '6px',
            fontSize: '0.8rem',
            fontWeight: '700',
            display: 'flex',
            alignItems: 'center',
            gap: '3px',
            flexShrink: 0
          }}>
            <FaStar style={{ fontSize: '0.75rem' }} /> {ratingVal}
          </span>
        </div>

        {/* Colorful Category Tags (Corner Radius 6px) */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          {restaurant.cuisine?.map((cuisine, i) => (
            <span key={i} style={{
              background: '#e0e7ff',
              color: '#3730a3',
              padding: '3px 9px',
              borderRadius: '6px',
              fontSize: '0.75rem',
              fontWeight: '700',
              textTransform: 'capitalize'
            }}>
              {cuisine}
            </span>
          ))}
        </div>

        {/* Address Line */}
        <p style={{ margin: 0, fontSize: '0.82rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '5px' }}>
          <FaMapMarkerAlt style={{ color: '#10b981', flexShrink: 0 }} />
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {highlightedAddress || restaurant.address || 'Chennai'}
          </span>
        </p>

        {/* Bottom Bar: Highly Visible Operating Hours */}
        <div style={{
          marginTop: 'auto',
          paddingTop: '0.75rem',
          borderTop: '1px solid #f1f5f9',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <span style={{ fontSize: '0.8rem', color: '#334155', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '5px' }}>
            <FaClock style={{ color: '#10b981' }} /> {restaurant.openHours || '10:00 AM - 11:00 PM'}
          </span>
          <span style={{
            color: '#10b981',
            fontWeight: '700',
            fontSize: '0.82rem',
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
          }}>
            View Menu <FaArrowRight style={{ fontSize: '0.75rem' }} />
          </span>
        </div>
      </div>
    </div>
  );
};

export default RestaurantCard;