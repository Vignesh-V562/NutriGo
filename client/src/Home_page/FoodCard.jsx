import React, { useState } from 'react';
import { FaStar, FaHeart, FaRegHeart, FaLeaf, FaDrumstickBite, FaPlus, FaMinus, FaShoppingCart, FaCheck } from 'react-icons/fa';

const FoodCard = ({
  item,
  isFavorite,
  toggleFavorite,
  cartQuantity = 0,
  handleIncrement,
  handleDecrement,
  viewItemDetails,
  highlightedName,
  highlightedCategory
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [isHeartPopping, setIsHeartPopping] = useState(false);

  const handleAddClick = (e) => {
    e.stopPropagation();
    setIsAdding(true);
    setTimeout(() => {
      handleIncrement(item._id);
      setIsAdding(false);
    }, 400);
  };

  const handleFavClick = (e) => {
    e.stopPropagation();
    setIsHeartPopping(true);
    toggleFavorite(item._id);
    setTimeout(() => setIsHeartPopping(false), 600);
  };

  return (
    <div
      className="food-card"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        borderRadius: '18px',
        overflow: 'hidden',
        background: 'white',
        border: '1px solid #e2e8f0',
        boxShadow: isHovered ? '0 16px 36px rgba(0,0,0,0.12)' : '0 6px 20px rgba(0,0,0,0.05)',
        transition: 'transform 0.3s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        transform: isHovered ? 'translateY(-8px)' : 'translateY(0)',
        minWidth: '280px',
        maxWidth: '340px',
        height: 'fit-content',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative'
      }}
    >
      {/* Top Badges (Veg/Non-Veg & Rating) */}
      <div style={{ position: 'absolute', top: '12px', left: '12px', zIndex: 3, display: 'flex', gap: '6px' }}>
        {item.isVegetarian ? (
          <span style={{
            background: 'rgba(16, 185, 129, 0.95)',
            color: 'white',
            padding: '3px 9px',
            borderRadius: '20px',
            fontSize: '0.73rem',
            fontWeight: '700',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            boxShadow: '0 2px 8px rgba(16,185,129,0.3)'
          }}>
            <FaLeaf /> Veg
          </span>
        ) : (
          <span style={{
            background: 'rgba(239, 68, 68, 0.95)',
            color: 'white',
            padding: '3px 9px',
            borderRadius: '20px',
            fontSize: '0.73rem',
            fontWeight: '700',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            boxShadow: '0 2px 8px rgba(239,68,68,0.3)'
          }}>
            <FaDrumstickBite /> Non-Veg
          </span>
        )}
        <span style={{
          background: 'rgba(15, 23, 42, 0.75)',
          backdropFilter: 'blur(4px)',
          color: 'white',
          padding: '3px 8px',
          borderRadius: '20px',
          fontSize: '0.73rem',
          fontWeight: '700',
          display: 'flex',
          alignItems: 'center',
          gap: '3px'
        }}>
          <FaStar style={{ color: '#f59e0b', fontSize: '0.75rem' }} /> 4.8
        </span>
      </div>

      {/* Favorite Heart Button with Pop Animation */}
      <button
        className={`like-btn ${isHeartPopping ? 'heart-bounce' : ''}`}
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
          width: '34px',
          height: '34px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          boxShadow: isFavorite ? '0 4px 14px rgba(239, 68, 68, 0.35)' : '0 4px 12px rgba(0,0,0,0.15)',
          transform: isHeartPopping ? 'scale(1.35)' : 'scale(1)',
          transition: 'transform 0.25s cubic-bezier(0.175, 0.885, 0.32, 1.275), box-shadow 0.2s'
        }}
      >
        {isFavorite ? <FaHeart style={{ color: '#ef4444', fontSize: '1rem', transition: 'transform 0.2s' }} /> : <FaRegHeart style={{ color: '#64748b', fontSize: '1rem' }} />}
      </button>

      {/* Food Photo Header */}
      <div
        onClick={() => viewItemDetails && viewItemDetails(item)}
        style={{
          width: '100%',
          height: '180px',
          backgroundImage: `url(${item.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600'})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          cursor: 'pointer',
          transition: 'transform 0.4s ease',
          transform: isHovered ? 'scale(1.06)' : 'scale(1)'
        }}
      />

      {/* Card Content — Tight padding, zero empty bottom whitespace! */}
      <div style={{ padding: '0.9rem 1rem 0.9rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
        <h3 
          onClick={() => viewItemDetails && viewItemDetails(item)}
          style={{ margin: 0, fontSize: '1.08rem', fontWeight: '800', color: '#0f172a', cursor: 'pointer', lineHeight: 1.3 }}
        >
          {highlightedName || item.name}
        </h3>

        {/* Category & Price Row */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', margin: '2px 0' }}>
          <span style={{ background: '#e0e7ff', color: '#3730a3', padding: '3px 10px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: '700', textTransform: 'capitalize' }}>
            {highlightedCategory || item.category}
          </span>
          <span style={{ fontSize: '1.25rem', fontWeight: '800', color: '#10b981', letterSpacing: '-0.3px' }}>
            ₹{item.price.toFixed(2)}
          </span>
        </div>

        {/* Action Controls — Equal 50/50 Side-by-Side Buttons */}
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginTop: '0.4rem' }}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              viewItemDetails && viewItemDetails(item);
            }}
            style={{
              flex: 1,
              padding: '9px 12px',
              border: 'none',
              background: 'linear-gradient(135deg, #ff6b6b 0%, #ff4757 100%)',
              color: 'white',
              borderRadius: '12px',
              fontWeight: '700',
              fontSize: '0.82rem',
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(255, 107, 107, 0.3)',
              transition: 'transform 0.15s ease, box-shadow 0.15s ease'
            }}
          >
            Details
          </button>

          {cartQuantity > 0 ? (
            <div style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              background: '#ecfdf5',
              border: '2px solid #10b981',
              borderRadius: '12px',
              padding: '5px 8px'
            }}>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleDecrement(item._id);
                }}
                style={{ background: '#10b981', color: 'white', border: 'none', borderRadius: '50%', width: '24px', height: '24px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <FaMinus size={10} />
              </button>
              <span style={{ fontWeight: '800', fontSize: '0.88rem', color: '#065f46' }}>
                {cartQuantity}
              </span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleIncrement(item._id);
                }}
                style={{ background: '#10b981', color: 'white', border: 'none', borderRadius: '50%', width: '24px', height: '24px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <FaPlus size={10} />
              </button>
            </div>
          ) : (
            <button
              className={`add-cart-btn ${isAdding ? 'cart-add-bounce' : ''}`}
              onClick={handleAddClick}
              style={{
                flex: 1,
                padding: '9px 12px',
                background: isAdding ? 'linear-gradient(135deg, #059669 0%, #047857 100%)' : 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '12px',
                fontWeight: '700',
                fontSize: '0.82rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                boxShadow: isAdding ? '0 8px 22px rgba(16, 185, 129, 0.6)' : '0 4px 12px rgba(16,185,129,0.3)',
                transition: 'background 0.2s, box-shadow 0.2s'
              }}
            >
              {isAdding ? <FaCheck size={13} /> : <FaShoppingCart size={12} />} 
              {isAdding ? 'Added!' : 'Add to Cart'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default FoodCard;
