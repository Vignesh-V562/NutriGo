import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FaHeart, FaRegHeart, FaStar, FaClock, FaUtensils, FaLeaf, FaArrowLeft } from 'react-icons/fa';
import { IoLocationSharp } from 'react-icons/io5';
import '../assets/style/Homepage.css';
import './ViewRestaurantDetails.css';
import { API_ENDPOINTS } from '../config/api.config';
import FoodCard from '../Home_page/FoodCard';
import ItemDetailsModal from '../Home_page/ItemDetailsModal';

function ViewRestaurantDetails({
  cart,
  setCart,
  handleIncrement,
  handleDecrement,
  favorites = [],
  toggleFavorite
}) {
  const navigate = useNavigate();
  const { id } = useParams();
  const [restaurant, setRestaurant] = useState(null);
  const [foodItems, setFoodItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [selectedItem, setSelectedItem] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');
  
  const [localFavorites, setLocalFavorites] = useState([]);
  
  const activeFavorites = toggleFavorite ? favorites : localFavorites;
  const activeToggleFavorite = toggleFavorite || ((itemId) => {
    setLocalFavorites(prev =>
      prev.includes(itemId)
        ? prev.filter(fid => fid !== itemId)
        : [...prev, itemId]
    );
  });

  useEffect(() => {
    async function fetchData() {
      try {
        const [resRes, foodRes] = await Promise.all([
          fetch(`${API_ENDPOINTS.RESTAURANTS}/${id}`),
          fetch(`${API_ENDPOINTS.FOOD_ITEMS}-by-restaurant?restaurantId=${id}`)
        ]);

        if (!resRes.ok) throw new Error('Failed to fetch restaurant');
        if (!foodRes.ok) throw new Error('Failed to fetch menu items');

        const resData = await resRes.json();
        const foodData = await foodRes.json();

        setRestaurant(resData);
        setFoodItems(foodData);
      } catch (err) {
        console.error('Error fetching data:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [id]);

  const categories = ['All', ...new Set(foodItems.map(item => item.category))];
  const filteredItems = selectedCategory === 'All'
    ? foodItems
    : foodItems.filter(item => item.category === selectedCategory);

  const addToCartAndNavigate = () => {
    navigate('/cart');
  };

  if (loading) return (
    <div className="loading-container">
      <div className="loading-spinner"></div>
      <p>Loading menu & restaurant details...</p>
    </div>
  );

  if (error) return (
    <div className="error-container">
      <p className="error-message">❌ {error}</p>
      <button className="back-button" onClick={() => navigate(-1)}>Go Back</button>
    </div>
  );

  if (!restaurant) return (
    <div className="not-found-container">
      <p>Restaurant not found</p>
      <button className="back-button" onClick={() => navigate(-1)}>Go Back</button>
    </div>
  );

  return (
    <div className="restaurant-detail-container">
      {/* Restaurant Header Section */}
      <div className="restaurant-header">
        {/* Back Button float directly on top-left of the banner */}
        <button className="back-button" onClick={() => navigate(-1)}>
          <FaArrowLeft /> Back
        </button>

        {restaurant.images?.[0] && (
          <div className="restaurant-banner" style={{ backgroundImage: `url(${restaurant.images[0]})` }} />
        )}

        <div className="restaurant-info-overlay">
          <div className="restaurant-meta">
            <h1 className="restaurant-name">{restaurant.name}</h1>

            <div className="restaurant-tags">
              <span className="rating-tag">
                <FaStar className="icon" style={{ color: '#000000' }} /> {restaurant.rating}
              </span>
              {restaurant.cuisine?.map((cuisine, index) => (
                <span key={index} className="cuisine-tag">{cuisine}</span>
              ))}
              {restaurant.isVegetarian && (
                <span className="veg-tag">
                  <FaLeaf className="icon" /> Veg
                </span>
              )}
            </div>

            <button
              className="about-button"
              onClick={() => navigate(`/about-restaurant`)}
            >
              Learn More About Us
            </button>
          </div>
        </div>
      </div>

      {/* Restaurant Overview Grid Section (About & Address details) */}
      <div className="restaurant-overview-section">
        <div className="overview-about-card">
          <h2>About {restaurant.name}</h2>
          <p className="about-text">{restaurant.description}</p>
        </div>

        <div className="overview-info-card">
          <h2>Contact & Timings</h2>
          <div className="info-row">
            <IoLocationSharp className="info-icon" />
            <div className="info-details">
              <h4>Address</h4>
              <p>{restaurant.address}</p>
            </div>
          </div>
          <div className="info-row">
            <FaClock className="info-icon" />
            <div className="info-details">
              <h4>Opening Hours</h4>
              <p>{restaurant.openHours}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Menu Section */}
      <div className="menu-section">
        <div className="menu-header">
          <h2>Menu</h2>
          <div className="category-filters">
            {categories.map(category => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`category-filter ${selectedCategory === category ? 'active' : ''}`}
              >
                {category.charAt(0).toUpperCase() + category.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {filteredItems.length === 0 ? (
          <div className="empty-menu">
            <p>No items available in this category</p>
          </div>
        ) : (
          <div className="food-items-grid">
            {filteredItems.map(item => (
              <FoodCard
                key={item._id}
                item={item}
                isFavorite={activeFavorites.includes(item._id)}
                toggleFavorite={activeToggleFavorite}
                cartQuantity={cart[item._id] || 0}
                handleIncrement={handleIncrement}
                handleDecrement={handleDecrement}
                viewItemDetails={(clickedItem) => {
                  setSelectedItem(clickedItem);
                  setShowModal(true);
                }}
              />
            ))}
          </div>
        )}
      </div>

      {/* Item Details Modal */}
      {showModal && selectedItem && (
        <ItemDetailsModal
          item={selectedItem}
          favorites={activeFavorites}
          toggleFavorite={activeToggleFavorite}
          cart={cart}
          handleIncrement={handleIncrement}
          handleDecrement={handleDecrement}
          onClose={() => setShowModal(false)}
        />
      )}

      {/* Floating Cart Button */}
      {Object.keys(cart).length > 0 && (
        <div className="floating-cart" onClick={addToCartAndNavigate}>
          <div className="cart-count">{Object.values(cart).reduce((a, b) => a + b, 0)}</div>
          <button className="view-cart-button">View Cart & Checkout</button>
          <div className="cart-total">
            ₹{Object.entries(cart).reduce((total, [itemId, quantity]) => {
              const item = foodItems.find(i => i._id === itemId);
              return total + (item ? item.price * quantity : 0);
            }, 0).toFixed(2)}
          </div>
        </div>
      )}
    </div>
  );
}

export default ViewRestaurantDetails;