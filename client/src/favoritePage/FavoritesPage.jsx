import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './FavoritesPage.css';
import ItemDetailsModal from '../Home_page/ItemDetailsModal';
import RestaurantCard from '../Home_page/RestaurantCard';
import FoodCard from '../Home_page/FoodCard';
import { FaArrowLeft } from 'react-icons/fa';

const FavoritesPage = ({
  favorites,
  toggleFavorite,
  popularItems,
  restaurants,
  cart,
  setCart
}) => {
  const [showModal, setShowModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const navigate = useNavigate();

  const favoriteRestaurants = restaurants.filter(r => favorites.includes(r._id));
  const favoriteFoodItems = popularItems.filter(i => favorites.includes(i._id));

  const viewItemDetails = (item) => {
    setSelectedItem(item);
    setShowModal(true);
  };

  const handleIncrement = (itemId) => {
    setCart(prev => ({
      ...prev,
      [itemId]: (prev[itemId] || 0) + 1
    }));
  };

  const handleDecrement = (itemId) => {
    if (cart[itemId] > 1) {
      setCart(prev => ({
        ...prev,
        [itemId]: prev[itemId] - 1
      }));
    } else {
      const newCart = { ...cart };
      delete newCart[itemId];
      setCart(newCart);
    }
  };

  return (
    <div className="favorites-page">
      {/* Top Header Bar */}
      <div className="favorites-header-bar">
        <Link to="/" className="back-to-home-top">
          <FaArrowLeft /> Back to Home
        </Link>
        <h1 className="favorites-title">Your Favorites</h1>
      </div>

      {/* Favorite Restaurants */}
      <section className="favorite-section">
        <h2>Restaurants ({favoriteRestaurants.length})</h2>
        {favoriteRestaurants.length > 0 ? (
          <div className="favorites-grid">
            {favoriteRestaurants.map(restaurant => (
              <RestaurantCard
                key={restaurant._id}
                restaurant={restaurant}
                isFavorite={true}
                toggleFavorite={toggleFavorite}
                onQuickView={() => navigate(`/view-restaurant/${restaurant._id}`)}
              />
            ))}
          </div>
        ) : (
          <p className="no-favorites">You haven't favorited any restaurants yet.</p>
        )}
      </section>

      {/* Favorite Food Items */}
      <section className="favorite-section">
        <h2>Food Items ({favoriteFoodItems.length})</h2>
        {favoriteFoodItems.length > 0 ? (
          <div className="favorites-grid">
            {favoriteFoodItems.map(item => (
              <FoodCard
                key={item._id}
                item={item}
                isFavorite={true}
                toggleFavorite={toggleFavorite}
                cartQuantity={cart[item._id] || 0}
                handleIncrement={handleIncrement}
                handleDecrement={handleDecrement}
                viewItemDetails={viewItemDetails}
              />
            ))}
          </div>
        ) : (
          <p className="no-favorites">You haven't favorited any food items yet.</p>
        )}
      </section>

      {/* Modal */}
      {showModal && selectedItem && (
        <ItemDetailsModal
          item={selectedItem}
          favorites={favorites}
          toggleFavorite={toggleFavorite}
          cart={cart}
          handleIncrement={handleIncrement}
          handleDecrement={handleDecrement}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
};

export default FavoritesPage;

