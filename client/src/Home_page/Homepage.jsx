import React, { useState, useEffect } from 'react';
import '../assets/style/Homepage.css';
import { Link, useNavigate } from 'react-router-dom';
import RestaurantCard from './RestaurantCard';
import FoodCard from './FoodCard';
import ItemDetailsModal from './ItemDetailsModal';
import { FaFacebook, FaTwitter, FaInstagram, FaLinkedin, FaHeart, FaRegHeart, FaPhone, FaEnvelope, FaBuilding, FaSearch, FaTimes, FaLeaf, FaStar, FaUtensils, FaFire, FaPizzaSlice, FaIceCream } from 'react-icons/fa';
import { performSearch, getSuggestions } from '../utils/searchHelper';
import { useLocation } from 'react-router-dom';
import { useRef } from 'react';
import api from '../utils/api';
import { useAuth } from '../Login/auth/AuthProvider';

const Homepage = ({
  favorites,
  setFavorites,
  cart,
  setCart,
  popularItems,
  restaurants,
  loading,
  error,
  toggleFavorite,
  handleIncrement,
  handleDecrement
}) => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [recommendations, setRecommendations] = useState([]);
  const [activeCategory, setActiveCategory] = useState('All');
  const [isHoveringCategories, setIsHoveringCategories] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const categories = ['Desserts', 'Indian', 'South_Indian', 'North_Indian', 'American', 'Vegetarian', 'Chinese', 'Italian'];
  const searchResultsRef = useRef(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState({ items: [], restaurants: [] });
  const [isSearching, setIsSearching] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [filteredSuggestions, setFilteredSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const suggestedTags = ['veg only', 'dessert', 'under 250', 'pizza', 'Anna Nagar'];


  const handleCuisineCategoryClick = (category) => {

    const matchedRestaurants = restaurants.filter((rest) =>
      rest.cuisine.some(c => c.toLowerCase() === category.toLowerCase())
    );

    const matchedRestaurantIds = matchedRestaurants.map(r => r._id);

    const matchedItems = popularItems.filter(item =>
      matchedRestaurantIds.includes(item.restaurantId)
    );

    setSearchQuery(category);
    setSearchResults({
      items: matchedItems,
      restaurants: matchedRestaurants
    });
    setIsSearching(true);

    setTimeout(() => {
      if (searchResultsRef.current) {
        searchResultsRef.current.scrollIntoView({ behavior: 'smooth' });
      }
    }, 100);
  };



  const highlightText = (text, query) => {
    if (!query) return text;
    const regex = new RegExp(`(${query})`, 'gi');
    const parts = text.split(regex);
    return parts.map((part, i) =>
      part.toLowerCase() === query.toLowerCase()
        ? <mark key={i}>{part}</mark>
        : part
    );
  };

  const handleInputChange = (e) => {
    const value = e.target.value;
    setSearchQuery(value);
    if (value.trim()) {
      const newSuggestions = getSuggestions(value, popularItems, restaurants);
      setSuggestions(newSuggestions);
      setShowSuggestions(true);

      const matches = suggestedTags.filter(tag =>
        tag.toLowerCase().includes(value.toLowerCase())
      );
      setFilteredSuggestions(matches);
    } else {
      setSuggestions([]);
      setFilteredSuggestions([]);
      setShowSuggestions(false);
    }
  };

  const handleSuggestionClick = (suggestion) => {
    setSearchQuery(suggestion);
    setShowSuggestions(false);
    handleSearch(suggestion);
  };

  const handleSearch = (customQuery = null) => {
    const query = customQuery || searchQuery;
    const results = performSearch(query, popularItems, restaurants);
    setSearchResults(results);
    setIsSearching(true);
    setShowSuggestions(false);
    setSuggestions([]);
  };

  const triggerSearch = (query) => {
    const results = performSearch(query, popularItems, restaurants);
    setSearchResults(results);
    setIsSearching(true);
  };

  const viewItemDetails = (item) => {
    setSelectedItem(item);
    setShowModal(true);
  };


  useEffect(() => {
    const scroller = document.querySelector('.items-scroller');
    if (!scroller) return;


    if (isHovering) return;

    const interval = setInterval(() => {
      scroller.scrollBy({ left: 250, behavior: 'smooth' });

      if (scroller.scrollLeft + scroller.clientWidth >= scroller.scrollWidth - 10) {
        setTimeout(() => {
          scroller.scrollTo({ left: 0, behavior: 'smooth' });
        }, 1000);
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [isHovering, popularItems]);


  useEffect(() => {
    const scroller = document.querySelector('.items-scroller');
    if (!scroller) return;

    if (isHovering) return;

    const interval = setInterval(() => {
      if (isHovering) return;

      scroller.scrollBy({ left: 250, behavior: 'smooth' });

      if (scroller.scrollLeft + scroller.clientWidth >= scroller.scrollWidth - 10) {
        setTimeout(() => {
          scroller.scrollTo({ left: 0, behavior: 'smooth' });
        }, 1000);
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [isHovering, popularItems]);


  useEffect(() => {
    const scroller = document.querySelector('.categories-carousel');
    if (!scroller) return;

    if (isHoveringCategories) return;
    const interval = setInterval(() => {
      if (isHoveringCategories) return;

      scroller.scrollBy({ left: 250, behavior: 'smooth' });

      if (scroller.scrollLeft + scroller.clientWidth >= scroller.scrollWidth - 10) {
        setTimeout(() => {
          scroller.scrollTo({ left: 0, behavior: 'smooth' });
        }, 1000);
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [isHoveringCategories, categories]);

  useEffect(() => {
    const fetchRecommendations = async () => {
      if (!currentUser) return;
      try {
        const res = await api.get('/restaurants/recommendations');
        if (res.data.success) {
          setRecommendations(res.data.recommendations);
        }
      } catch (err) {
        console.error('Failed to load recommendations:', err);
      }
    };
    fetchRecommendations();
  }, [currentUser]);

  const filteredItems = activeCategory === 'All'
    ? popularItems
    : popularItems.filter(item => item.category === activeCategory);

  if (loading) {
    return (
      <div className="loading-container" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '80vh', paddingTop: '100px' }}>
        <div className="loading-spinner" style={{ width: '50px', height: '50px', border: '5px solid #f3f3f3', borderTop: '5px solid #ff4757', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
        <p style={{ fontWeight: '700', color: '#475569', marginTop: '1rem' }}>Loading NutriGo...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '80vh', paddingTop: '100px', padding: '20px' }}>
        <div style={{ background: '#fee2e2', border: '2px solid #ef4444', padding: '2.5rem', borderRadius: '20px', maxWidth: '500px', textAlign: 'center', boxShadow: '0 15px 35px rgba(239, 68, 68, 0.15)' }}>
          <span style={{ fontSize: '3rem' }}>⚠️</span>
          <h2 style={{ color: '#991b1b', margin: '1rem 0 0.5rem', fontWeight: '850' }}>Connection Error</h2>
          <p style={{ color: '#b91c1c', fontWeight: '600', marginBottom: '1.5rem', lineHeight: '1.6' }}>Could not connect to the NutriGo servers. Please make sure the backend API is running.</p>
          <button onClick={() => window.location.reload()} style={{ background: '#ef4444', color: 'white', border: 'none', padding: '12px 24px', borderRadius: '10px', fontWeight: '700', cursor: 'pointer', transition: 'background 0.2s', boxShadow: '0 4px 12px rgba(239, 68, 68, 0.25)' }}>
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="food-delivery-app">
      {/* Hero Section */}
      <section className="hero" id="home">
        <div className="hero-content">
          <h1>Gourmet Meals Delivered to Your Door</h1>
          <p>Discover culinary delights from the best restaurants in town</p>
          <div className="hero-search-wrapper">
            <div className="hero-search-box">
              <FaSearch className="hero-search-icon" />
              <input
                type="text"
                placeholder="Search food, restaurant, cuisine (e.g. Veg, Biryani, Pizza)..."
                value={searchQuery}
                onChange={handleInputChange}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                className="hero-search-input"
              />
              {searchQuery && (
                <button
                  className="hero-clear-btn"
                  onClick={() => {
                    setSearchQuery('');
                    setIsSearching(false);
                    setSearchResults({ items: [], restaurants: [] });
                    setSuggestions([]);
                    setShowSuggestions(false);
                  }}
                  aria-label="Clear search"
                >
                  <FaTimes />
                </button>
              )}
              <button className="hero-search-btn" onClick={() => handleSearch()}>
                <FaSearch /> Search
              </button>

              {/* Suggestions Dropdown */}
              {showSuggestions && suggestions.length > 0 && (
                <ul className="search-suggestions">
                  {suggestions.map((tag, index) => (
                    <li key={index} onClick={() => handleSuggestionClick(tag)}>
                      <FaSearch style={{ marginRight: '10px', opacity: 0.4, fontSize: '0.8rem' }} />
                      {tag}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Quick Search Tags */}
            <div className="hero-quick-tags">
              <button className="hero-tag" onClick={() => { setSearchQuery('veg'); handleSearch('veg'); }}>
                #Veg
              </button>
              <button className="hero-tag" onClick={() => { setSearchQuery('biryani'); handleSearch('biryani'); }}>
                #Biryani
              </button>
              <button className="hero-tag" onClick={() => { setSearchQuery('dessert'); handleSearch('dessert'); }}>
                #Desserts
              </button>
              <button className="hero-tag" onClick={() => { setSearchQuery('pizza'); handleSearch('pizza'); }}>
                #Pizza
              </button>
              <button className="hero-tag" onClick={() => { setSearchQuery('south indian'); handleSearch('south indian'); }}>
                #South Indian
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Search Results Section */}
      {isSearching && (
        <section className="search-results" ref={searchResultsRef}>
          <h2 className="section-title-search">Search Results for "{searchQuery}"</h2>

          {/* Matching Restaurants */}
          <h3 className="results-subheading">Restaurants</h3>
          <div className="restaurants-grid">
            {searchResults.restaurants.length === 0 ? (
              <p className="no-data-message">No matching restaurants.</p>
            ) : (
              searchResults.restaurants.map(restaurant => (
                <RestaurantCard
                  key={restaurant._id}
                  restaurant={restaurant}
                  isFavorite={favorites.includes(restaurant._id)}
                  toggleFavorite={toggleFavorite}
                  onQuickView={() => navigate(`/view-restaurant/${restaurant._id}`)}
                  highlightedName={highlightText(restaurant.name, searchQuery)}
                  highlightedAddress={highlightText(restaurant.address, searchQuery)}
                />
              ))
            )}
          </div>

          {/* Matching Food Items */}
          <h3 className="results-subheading">Food Items</h3>
          <div className="items-scroller">
            {searchResults.items.length === 0 ? (
              <p className="no-data-message">No matching food items.</p>
            ) :

              (
                searchResults.items.map(item => (
                  <FoodCard
                    key={item._id}
                    item={item}
                    isFavorite={favorites.includes(item._id)}
                    toggleFavorite={toggleFavorite}
                    cartQuantity={cart[item._id] || 0}
                    handleIncrement={handleIncrement}
                    handleDecrement={handleDecrement}
                    viewItemDetails={viewItemDetails}
                    highlightedName={highlightText(item.name, searchQuery)}
                    highlightedCategory={highlightText(item.category, searchQuery)}
                  />
                ))
              )
            }
          </div>

          {/* Clear Search */}
          <div className="clear-search-wrapper">
            <button className="clear-search" onClick={() => {
              setIsSearching(false);
              setSearchQuery('');
              setSearchResults({ items: [], restaurants: [] });
              setFilteredCuisine(null);
            }}>
              Clear Search
            </button>
          </div>
        </section>
      )}

      {/* Cuisine Filter Section */}
      <section className="featured-categories">
        <h2 className="section-heading">What's Your Craving?</h2>
        <div className="categories-carousel"
          onMouseEnter={() => setIsHoveringCategories(true)}
          onMouseLeave={() => setIsHoveringCategories(false)}
        >
          {categories.map(category => (
            <div
              key={category}
              className={`category-card ${activeCategory === category ? 'active' : ''}`}
              onClick={() => handleCuisineCategoryClick(category)}
            >
              <div className="category-image-wrapper">
                <div
                  className="category-image"
                  style={{ backgroundImage: `url(${getCategoryImage(category)})` }}
                  aria-label={category}
                >
                  <div className="category-image-back" style={{ backgroundImage: `url(${getChefImage(category)})` }}>
                  </div>
                </div>
              </div>
              <h3>{category}</h3>
            </div>
          ))}
        </div>
      </section>

      {/* Popular Items */}
      <section className="popular-items" id="popular">
        <div className="section-header">
          <h2>{activeCategory === 'All' ? 'Popular Food Items' : activeCategory}</h2>
        </div>
        <div className="items-scroller" onMouseEnter={() => setIsHovering(true)}
          onMouseLeave={() => setIsHovering(false)}
        >
          {!filteredItems || filteredItems.length === 0 ? (
            <p className="no-data-message">No food items found...</p>
          ) : (
            filteredItems.map(item => (
              <FoodCard
                key={item._id}
                item={item}
                isFavorite={favorites.includes(item._id)}
                toggleFavorite={toggleFavorite}
                cartQuantity={cart[item._id] || 0}
                handleIncrement={handleIncrement}
                handleDecrement={handleDecrement}
                viewItemDetails={viewItemDetails}
              />
            ))
          )}
        </div>
      </section>

      {/* Recommended For You Section */}
      {currentUser && recommendations.length > 0 && (
        <section className="restaurant-section" id="recommendations" style={{ background: '#fef2f2', padding: '30px 20px', borderRadius: '16px', margin: '30px 0' }}>
          <div className="section-header">
            <div>
              <h2 style={{ margin: 0, fontSize: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>Recommended For You</h2>
              <p style={{ margin: '5px 0 0 0', fontSize: '13px', color: '#6b7280' }}>Tailored to your taste and ordering history</p>
            </div>
          </div>
          <div className="restaurants-grid" style={{ marginTop: '20px' }}>
            {recommendations.map((restaurant) => (
              <RestaurantCard
                key={restaurant._id}
                restaurant={restaurant}
                isFavorite={favorites.includes(restaurant._id)}
                toggleFavorite={toggleFavorite}
                onQuickView={() => navigate(`/view-restaurant/${restaurant._id}`)}
              />
            ))}
          </div>
        </section>
      )}

      {/* Restaurants Grid */}
      <section className="restaurant-section" id="restaurants">
        <div className="section-header">
          <h2>Top Rated Restaurants</h2>
          <button className="view-all" onClick={() => navigate('/all-restaurants')}>
            View All
          </button>
        </div>
        <div className="restaurants-grid">
          {!restaurants || restaurants.length === 0 ? (
            <p className="no-data-message">No restaurants available at the moment.</p>
          ) : (
            restaurants.filter(r => r.rating >= 4.5).map((restaurant) => (
              <RestaurantCard
                key={restaurant._id}
                restaurant={restaurant}
                isFavorite={favorites.includes(restaurant._id)}
                toggleFavorite={toggleFavorite}
                onQuickView={() => navigate(`/view-restaurant/${restaurant._id}`)}
              />
            ))
          )}
        </div>
      </section>

      {/* Item Details Modal */}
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


const getCategoryImage = (category) => {
  const urls = {
    Indian: 'https://res.cloudinary.com/dyd2gm5m6/image/upload/v1752992287/skgzhlikvqzalh0xdnjx.jpg',
    South_Indian: 'https://res.cloudinary.com/dyd2gm5m6/image/upload/v1752992322/tkynidnay3nl799ntpjo.jpg',
    North_Indian: 'https://res.cloudinary.com/dyd2gm5m6/image/upload/v1752992349/lrlzdvx3pfqjgbrgluld.jpg',
    Chinese: 'https://res.cloudinary.com/dyd2gm5m6/image/upload/v1752992368/dwexyaffewbdfcawopwt.jpg',
    Italian: 'https://res.cloudinary.com/dyd2gm5m6/image/upload/v1752992438/vn5rgn5irg1e74gf5n8o.jpg',
    American: 'https://res.cloudinary.com/dyd2gm5m6/image/upload/v1752992457/pkuxbnypgo1lwbn971tp.jpg',
    Desserts: 'https://res.cloudinary.com/dyd2gm5m6/image/upload/v1752992475/jeeaaem6somdhrklbixi.jpg',
    Vegetarian: 'https://res.cloudinary.com/dyd2gm5m6/image/upload/v1752992492/qvvbvgjgy5wf5kesadmx.jpg'
  };
  return urls[category];
};


const getChefImage = (category) => {
  const chefUrls = {
    Indian: 'https://res.cloudinary.com/dyd2gm5m6/image/upload/v1752992923/b5evx3dsgz19bf72oboi.jpg',
    South_Indian: 'https://res.cloudinary.com/dyd2gm5m6/image/upload/v1752993000/beh60eytmrmmvh6rekmp.jpg',
    North_Indian: 'https://res.cloudinary.com/dyd2gm5m6/image/upload/v1752993017/nfo9pdkkzqjbs5k8jocs.jpg',
    Chinese: 'https://res.cloudinary.com/dyd2gm5m6/image/upload/v1752993030/edvuek5ygktfhkosxrtw.png',
    Italian: 'https://res.cloudinary.com/dyd2gm5m6/image/upload/v1752993046/y0xa66xjr3mrciabyujl.jpg',
    American: 'https://res.cloudinary.com/dyd2gm5m6/image/upload/v1752993061/vrmaurqrvyhqfrco6c1u.jpg',
    Desserts: 'https://res.cloudinary.com/dyd2gm5m6/image/upload/v1752993075/jibqms2n5ak8nsrmxa5w.png',
    Vegetarian: 'https://res.cloudinary.com/dyd2gm5m6/image/upload/v1752993090/nfappkehtpdyhuhwfqu4.jpg'

  };
  return chefUrls[category];
};

export default Homepage;