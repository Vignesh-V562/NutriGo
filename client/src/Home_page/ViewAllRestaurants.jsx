import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import RestaurantCard from './RestaurantCard';
import { FaSearch, FaTimes, FaSlidersH, FaStar, FaArrowLeft, FaMotorcycle, FaLeaf, FaUtensils, FaSortAmountDown, FaChevronDown, FaCheck } from 'react-icons/fa';
import { performSearch } from '../utils/searchHelper';
import '../assets/style/Homepage.css';
import '../assets/style/ViewAllRestaurants.css';

const sortOptions = [
  { value: 'relevance', label: 'Relevance' },
  { value: 'rating', label: 'Rating: High to Low' },
  { value: 'delivery', label: 'Fastest Delivery First' },
  { value: 'name', label: 'Name (A - Z)' }
];

const AllRestaurants = ({ restaurants = [], favorites = [], toggleFavorite }) => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredRestaurants, setFilteredRestaurants] = useState([]);
  const [showFilters, setShowFilters] = useState(false);
  const [quickFilter, setQuickFilter] = useState('all');
  const [sortBy, setSortBy] = useState('relevance');
  const [isSortDropdownOpen, setIsSortDropdownOpen] = useState(false);
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  const [filters, setFilters] = useState({
    rating: null,
    deliveryTime: null,
    vegOnly: false
  });

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest('.custom-sort-dropdown-container')) {
        setIsSortDropdownOpen(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  // SEO Optimization & Metadata
  useEffect(() => {
    document.title = "Explore Top Restaurants & Fast Food Delivery | NutriGo";

    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.name = 'description';
      document.head.appendChild(metaDesc);
    }
    metaDesc.content = "Browse top-rated restaurants, cuisines, fast delivery options, and exclusive dining deals near you on NutriGo.";

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = window.location.origin + '/restaurants';
  }, []);

  // Mark data as loaded once restaurants prop arrives
  useEffect(() => {
    if (restaurants.length > 0) {
      setIsDataLoaded(true);
    }
  }, [restaurants]);

  // Filter & Search Engine Logic
  useEffect(() => {
    let list = [...restaurants];

    // 1. Text Search via Search Engine Helper
    if (searchTerm.trim()) {
      const searchRes = performSearch(searchTerm, [], restaurants);
      list = searchRes.restaurants;
    }

    // 2. Quick Filter Chips
    if (quickFilter === 'top-rated') {
      list = list.filter(r => (r.rating || 0) >= 4.5);
    } else if (quickFilter === 'fast-delivery') {
      list = list.filter(r => {
        const mins = parseInt(r.deliveryTime) || 35;
        return mins <= 30;
      });
    } else if (quickFilter === 'veg') {
      const vegKeywords = ['veg', 'vegetarian', 'pure veg', 'south indian', 'jain'];
      list = list.filter(r => {
        const cuisines = Array.isArray(r.cuisine) ? r.cuisine.map(c => String(c).toLowerCase()) : [];
        return cuisines.some(c => vegKeywords.some(kw => c.includes(kw)));
      });
    }

    // 3. Modal Panel Filters
    if (filters.rating) {
      list = list.filter(r => (r.rating || 0) >= filters.rating);
    }
    if (filters.deliveryTime) {
      list = list.filter(r => {
        const mins = parseInt(r.deliveryTime) || 35;
        return mins <= filters.deliveryTime;
      });
    }
    if (filters.vegOnly) {
      const vegKeywords = ['veg', 'vegetarian', 'pure veg', 'south indian', 'jain'];
      list = list.filter(r => {
        const cuisines = Array.isArray(r.cuisine) ? r.cuisine.map(c => String(c).toLowerCase()) : [];
        return cuisines.some(c => vegKeywords.some(kw => c.includes(kw)));
      });
    }

    // 4. Sorting
    if (sortBy === 'rating') {
      list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else if (sortBy === 'delivery') {
      list.sort((a, b) => (parseInt(a.deliveryTime) || 35) - (parseInt(b.deliveryTime) || 35));
    } else if (sortBy === 'name') {
      list.sort((a, b) => a.name.localeCompare(b.name));
    }

    setFilteredRestaurants(list);
  }, [searchTerm, restaurants, filters, quickFilter, sortBy]);

  const highlightMatch = (text) => {
    if (!searchTerm || typeof text !== 'string') return text;

    const regex = new RegExp(`(${searchTerm})`, 'gi');
    return text.split(regex).map((part, i) =>
      part.toLowerCase() === searchTerm.toLowerCase()
        ? <mark key={i}>{part}</mark>
        : part
    );
  };

  const activeFilterCount = (filters.rating ? 1 : 0) + (filters.deliveryTime ? 1 : 0) + (filters.vegOnly ? 1 : 0) + (quickFilter !== 'all' ? 1 : 0);

  return (
    <div className="food-delivery-app all-restaurants-page">
      <div className="restaurants-hero-section">
        <div className="hero-header-row">
          <button className="modern-back-btn" onClick={() => navigate('/')}>
            <FaArrowLeft /> Back to Home
          </button>

          <div className="seo-hero-badge">
            <span><FaUtensils style={{ color: '#10b981', marginRight: '4px' }} /> 50+ Partner Outlets</span>
          </div>
        </div>

        <div className="hero-content">
          <h1>Discover & Explore Top Restaurants</h1>
          <p>Order from your favorite local eateries with live order tracking and fast delivery.</p>
        </div>

        {/* State-of-the-Art Search Bar */}
        <div className="search-bar-container">
          <div className="search-input-box">
            <FaSearch className="search-box-icon" />
            <input
              type="text"
              placeholder="Search by restaurant name, cuisine (e.g. Biryani, Veg, Chinese), or location..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="seo-search-input"
            />
            {searchTerm && (
              <button className="clear-icon-btn" onClick={() => setSearchTerm('')} aria-label="Clear search">
                <FaTimes />
              </button>
            )}
            <button className="search-submit-btn">
              <FaSearch /> Search
            </button>
            <button 
              className={`filter-toggle-btn ${showFilters ? 'active' : ''}`}
              onClick={() => setShowFilters(!showFilters)}
            >
              <FaSlidersH /> Filters {activeFilterCount > 0 && <span className="filter-badge">{activeFilterCount}</span>}
            </button>
          </div>

          {/* Quick Filter Chips (No raw emojis!) */}
          <div className="quick-filter-chips">
            <button 
              className={`chip chip-all ${quickFilter === 'all' ? 'active' : ''}`}
              onClick={() => setQuickFilter('all')}
            >
              <FaUtensils className="chip-icon" /> All Outlets
            </button>
            <button 
              className={`chip chip-rated ${quickFilter === 'top-rated' ? 'active' : ''}`}
              onClick={() => setQuickFilter(quickFilter === 'top-rated' ? 'all' : 'top-rated')}
            >
              <FaStar className="chip-icon-rated" /> Top Rated (4.5+)
            </button>
            <button 
              className={`chip chip-delivery ${quickFilter === 'fast-delivery' ? 'active' : ''}`}
              onClick={() => setQuickFilter(quickFilter === 'fast-delivery' ? 'all' : 'fast-delivery')}
            >
              <FaMotorcycle className="chip-icon-delivery" /> Fast Delivery (Under 30 min)
            </button>
            <button 
              className={`chip chip-veg ${quickFilter === 'veg' ? 'active' : ''}`}
              onClick={() => setQuickFilter(quickFilter === 'veg' ? 'all' : 'veg')}
            >
              <FaLeaf className="chip-icon-veg" /> Pure Veg
            </button>
          </div>

          {/* Expandable Filters & Sort Panel */}
          {showFilters && (
            <div className="filters-panel">
              <div className="filter-group">
                <h4>Minimum Rating</h4>
                <div className="rating-filters">
                  {[4.5, 4.0, 3.5].map(rating => (
                    <button
                      key={rating}
                      className={`rating-filter ${filters.rating === rating ? 'active' : ''}`}
                      onClick={() => setFilters(prev => ({ ...prev, rating: prev.rating === rating ? null : rating }))}
                    >
                      {rating}+ <FaStar style={{ color: '#f59e0b' }} />
                    </button>
                  ))}
                </div>
              </div>

              <div className="filter-group">
                <h4>Max Delivery Time</h4>
                <div className="delivery-filters">
                  {[25, 35, 45].map((time) => (
                    <button
                      key={time}
                      className={`delivery-filter ${filters.deliveryTime === time ? 'active' : ''}`}
                      onClick={() => setFilters(prev => ({ ...prev, deliveryTime: prev.deliveryTime === time ? null : time }))}
                    >
                      Under {time} mins
                    </button>
                  ))}
                </div>
              </div>

              <div className="filter-group">
                <h4>Dietary Preference</h4>
                <button
                  className={`veg-filter ${filters.vegOnly ? 'active' : ''}`}
                  onClick={() => setFilters(prev => ({ ...prev, vegOnly: !prev.vegOnly }))}
                >
                  <FaLeaf style={{ color: '#10b981' }} /> Vegetarian Only
                </button>
              </div>

              <div className="filter-group">
                <h4>Sort Results</h4>
                <div className="custom-sort-dropdown-container">
                  <button 
                    className="custom-sort-btn"
                    onClick={() => setIsSortDropdownOpen(!isSortDropdownOpen)}
                    type="button"
                  >
                    <FaSortAmountDown className="sort-icon-prefix" />
                    <span className="sort-selected-label">
                      {sortOptions.find(o => o.value === sortBy)?.label || 'Relevance'}
                    </span>
                    <FaChevronDown className={`sort-chevron ${isSortDropdownOpen ? 'open' : ''}`} />
                  </button>

                  {isSortDropdownOpen && (
                    <div className="custom-sort-menu">
                      {sortOptions.map(option => (
                        <div
                          key={option.value}
                          className={`custom-sort-item ${sortBy === option.value ? 'selected' : ''}`}
                          onClick={() => {
                            setSortBy(option.value);
                            setIsSortDropdownOpen(false);
                          }}
                        >
                          <span>{option.label}</span>
                          {sortBy === option.value && <FaCheck className="check-icon" />}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main Grid Section */}
      <div className="all-restaurants-container">
        {searchTerm || quickFilter !== 'all' || filters.rating || filters.deliveryTime || filters.vegOnly || sortBy !== 'relevance' ? (
          <div className="results-count">
            Showing <strong>{filteredRestaurants.length}</strong> of {restaurants.length} restaurants available
          </div>
        ) : null}

        <div className="restaurants-grid">
          {!isDataLoaded ? (
            // Loading skeleton state
            <div className="no-results-container">
              <p className="no-data-message" style={{ color: '#94a3b8' }}>Loading restaurants...</p>
            </div>
          ) : filteredRestaurants.length === 0 ? (
            <div className="no-results-container">
              <p className="no-data-message">
                {searchTerm
                  ? `No restaurants match "${searchTerm}"...`
                  : 'No restaurants match your current filters.'}
              </p>
              <button
                className="reset-filters-btn"
                onClick={() => {
                  setSearchTerm('');
                  setQuickFilter('all');
                  setSortBy('relevance');
                  setFilters({ rating: null, deliveryTime: null, vegOnly: false });
                }}
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            filteredRestaurants.map((restaurant) => (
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
      </div>
    </div>
  );
};

export default AllRestaurants;