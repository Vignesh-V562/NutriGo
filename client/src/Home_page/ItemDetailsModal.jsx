import React from 'react';
import { FaHeart, FaRegHeart, FaCheckCircle, FaTimesCircle, FaLeaf, FaDrumstickBite, FaTimes, FaShoppingCart, FaPlus, FaMinus, FaStar } from 'react-icons/fa';

const ItemDetailsModal = ({
  item,
  favorites,
  toggleFavorite,
  cart,
  handleIncrement,
  handleDecrement,
  onClose
}) => {
  if (!item) return null;

  const isFav = favorites?.includes(item._id);
  const cartQty = cart?.[item._id] || 0;

  return (
    <div
      className="modal-overlay"
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(15, 23, 42, 0.65)',
        backdropFilter: 'blur(6px)',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem'
      }}
    >
      <div
        className="modal-content"
        onClick={e => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '460px',
          background: 'white',
          borderRadius: '24px',
          overflow: 'hidden',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
          display: 'flex',
          flexDirection: 'column',
          position: 'relative'
        }}
      >
        {/* Header Image (No overflow, sleek 200px visual height) */}
        <div style={{
          position: 'relative',
          width: '100%',
          height: '200px',
          flexShrink: 0,
          backgroundImage: `url(${item.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600'})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}>
          {/* Subtle Top Gradient for Floating Controls */}
          <div style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(to bottom, rgba(0,0,0,0.4) 0%, transparent 40%)'
          }} />

          {/* Top Left: Favorite Button */}
          <button
            onClick={() => toggleFavorite(item._id)}
            aria-label={isFav ? 'Remove from favorites' : 'Add to favorites'}
            style={{
              position: 'absolute',
              top: '14px',
              left: '14px',
              zIndex: 10,
              background: 'rgba(255, 255, 255, 0.95)',
              backdropFilter: 'blur(4px)',
              border: 'none',
              borderRadius: '50%',
              width: '36px',
              height: '36px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
            }}
          >
            {isFav ? <FaHeart style={{ color: '#ef4444', fontSize: '1.1rem' }} /> : <FaRegHeart style={{ color: '#64748b', fontSize: '1.1rem' }} />}
          </button>

          {/* Top Right: Close Button */}
          <button
            onClick={onClose}
            aria-label="Close modal"
            style={{
              position: 'absolute',
              top: '14px',
              right: '14px',
              zIndex: 10,
              background: 'rgba(255, 255, 255, 0.95)',
              backdropFilter: 'blur(4px)',
              border: 'none',
              borderRadius: '50%',
              width: '36px',
              height: '36px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: '#0f172a',
              boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
            }}
          >
            <FaTimes size={16} />
          </button>
        </div>

        {/* Modal Body (Clean padding, zero ugly scrollbars) */}
        <div style={{ padding: '1.25rem 1.4rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', overflow: 'hidden' }}>
          {/* Title & Badges */}
          <div>
            <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: '800', color: '#0f172a', lineHeight: 1.2 }}>
              {item.name}
            </h2>

            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '6px', flexWrap: 'wrap' }}>
              <span style={{
                background: '#e0e7ff',
                color: '#3730a3',
                padding: '2px 8px',
                borderRadius: '6px',
                fontSize: '0.73rem',
                fontWeight: '700',
                textTransform: 'capitalize'
              }}>
                {item.category ? (item.category.toLowerCase() === 'main' ? 'Main Course' : item.category.replace(/Dish\s*Dish/gi, 'Dish')) : 'Main Course'}
              </span>

              {item.isVegetarian ? (
                <span style={{
                  background: '#ecfdf5',
                  color: '#059669',
                  border: '1px solid #a7f3d0',
                  padding: '2px 8px',
                  borderRadius: '10px',
                  fontSize: '0.73rem',
                  fontWeight: '700',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '3px'
                }}>
                  <FaLeaf /> Veg
                </span>
              ) : (
                <span style={{
                  background: '#fef2f2',
                  color: '#dc2626',
                  border: '1px solid #fecaca',
                  padding: '2px 8px',
                  borderRadius: '10px',
                  fontSize: '0.73rem',
                  fontWeight: '700',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '3px'
                }}>
                  <FaDrumstickBite /> Non-Veg
                </span>
              )}

              <span style={{
                background: '#fffbe8',
                color: '#b45309',
                border: '1px solid #fde68a',
                padding: '2px 8px',
                borderRadius: '10px',
                fontSize: '0.73rem',
                fontWeight: '700',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '3px'
              }}>
                <FaStar style={{ color: '#f59e0b' }} /> 4.8 Rating
              </span>
            </div>
          </div>

          {/* Price & Availability */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.5rem' }}>
            <div style={{ fontSize: '1.45rem', fontWeight: '800', color: '#ff4757' }}>
              ₹{item.price.toFixed(2)}
            </div>

            <div>
              {item.isAvailable !== false ? (
                <span style={{ color: '#059669', fontWeight: '700', fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <FaCheckCircle /> In stock
                </span>
              ) : (
                <span style={{ color: '#dc2626', fontWeight: '700', fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <FaTimesCircle /> Sold Out
                </span>
              )}
            </div>
          </div>

          {/* Description */}
          {item.description && (
            <p style={{ margin: 0, color: '#475569', fontSize: '0.85rem', lineHeight: '1.4' }}>
              {item.description}
            </p>
          )}

          {/* Compact Customizations Section (Inline Rows) */}
          {item.customizations?.length > 0 && (
            <div style={{ background: '#f8fafc', padding: '8px 12px', borderRadius: '10px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <span style={{ fontSize: '0.73rem', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Customization Options
              </span>
              {item.customizations.map((cust, idx) => (
                <div key={idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '4px', borderTop: idx > 0 ? '1px dashed #e2e8f0' : 'none', paddingTop: idx > 0 ? '4px' : '0' }}>
                  <span style={{ fontSize: '0.78rem', fontWeight: '600', color: '#334155' }}>
                    {cust.name}:
                  </span>
                  <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                    {cust.options.map((opt, oIdx) => (
                      <span key={oIdx} style={{
                        background: 'white',
                        border: '1px solid #cbd5e1',
                        color: '#475569',
                        padding: '1px 7px',
                        borderRadius: '5px',
                        fontSize: '0.72rem',
                        fontWeight: '600'
                      }}>
                        {opt}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Action Bar (Orange NutriGo Brand Theme) */}
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginTop: '0.2rem' }}>
            {cartQty > 0 ? (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                background: '#fff0f0',
                border: '2px solid #ff4757',
                borderRadius: '12px',
                padding: '7px 12px',
                width: '100%',
                justifyContent: 'center'
              }}>
                <button
                  onClick={() => handleDecrement(item._id)}
                  style={{ background: '#ff4757', color: 'white', border: 'none', borderRadius: '50%', width: '26px', height: '26px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  <FaMinus size={11} />
                </button>
                <span style={{ fontWeight: '800', fontSize: '1rem', color: '#ff4757', minWidth: '24px', textAlign: 'center' }}>
                  {cartQty} in Cart
                </span>
                <button
                  onClick={() => handleIncrement(item._id)}
                  style={{ background: '#ff4757', color: 'white', border: 'none', borderRadius: '50%', width: '26px', height: '26px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  <FaPlus size={11} />
                </button>
              </div>
            ) : (
              <button
                className="add-cart-btn"
                onClick={() => {
                  handleIncrement(item._id);
                  onClose();
                }}
                style={{
                  flex: 1,
                  padding: '11px 16px',
                  background: 'linear-gradient(135deg, #ff6b6b 0%, #ff4757 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '12px',
                  fontWeight: '800',
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  boxShadow: '0 6px 16px rgba(255, 107, 107, 0.35)',
                  transition: 'transform 0.2s'
                }}
              >
                <FaShoppingCart /> Add to Cart — ₹{item.price.toFixed(2)}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ItemDetailsModal;