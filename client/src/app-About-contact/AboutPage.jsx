import React from 'react';
import { Link } from 'react-router-dom';
import { 
  FaLeaf, FaShippingFast, FaShieldAlt, FaHeart, 
  FaStar, FaUtensils, FaCheckCircle, FaUserCheck, FaChevronRight 
} from 'react-icons/fa';
import './AboutPage.css';

const AboutPage = () => {
  const stats = [
    { label: "Happy Foodies", value: "50,000+" },
    { label: "Partner Outlets", value: "500+" },
    { label: "On-Time Delivery", value: "99.8%" },
    { label: "Average Rating", value: "4.9 ★" }
  ];

  const pillars = [
    {
      icon: <FaLeaf />,
      title: "Nutritional Precision",
      desc: "Every dish features accurate macro breakdowns for calories, protein, carbs, and healthy fats curated by certified nutritionists."
    },
    {
      icon: <FaShippingFast />,
      title: "Express Live Delivery",
      desc: "Real-time Socket.io tracking ensures your organic meals arrive piping hot and fresh within 30-45 minutes."
    },
    {
      icon: <FaShieldAlt />,
      title: "Farm-Fresh Quality",
      desc: "We partner exclusively with certified organic farms and top hygiene-rated kitchen facilities."
    },
    {
      icon: <FaHeart />,
      title: "Zero Preservatives",
      desc: "No artificial colors, zero trans fats, and 100% natural ingredients in every single bite."
    }
  ];

  const reviews = [
    {
      name: "Dr. Ananya R.",
      role: "Fitness & Nutrition Coach",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80",
      rating: 5,
      comment: "NutriGo completely transformed how my clients eat! The macro transparency and fresh taste are unmatched in India."
    },
    {
      name: "Rahul Varma",
      role: "Software Architect",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80",
      rating: 5,
      comment: "The real-time tracking is super smooth, and the meals arrive hot every evening after long coding sprints!"
    },
    {
      name: "Priya Sharma",
      role: "Yoga Instructor",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80",
      rating: 5,
      comment: "Finally a food app that truly prioritizes health without compromising on delicious flavors. 10/10 service!"
    }
  ];

  return (
    <div className="about-page">
      
      {/* 1. Hero Banner */}
      <section className="about-hero-section">
        <div className="hero-content-wrapper">
          <span className="hero-badge">
            <FaLeaf className="badge-leaf-icon" /> 100% Organic & Healthy Nutrition
          </span>
          <h1 className="hero-title">
            Revolutionizing Healthy Food Delivery Across India
          </h1>
          <p className="hero-description">
            NutriGo combines culinary mastery, nutritionist-curated recipes, and real-time live delivery tracking to nourish your daily active lifestyle.
          </p>
          <div className="hero-cta-group">
            <Link to="/restaurants" className="hero-primary-btn">
              Explore Outlets <FaChevronRight style={{ fontSize: '0.8rem' }} />
            </Link>
            <a href="#our-story" className="hero-secondary-btn">
              Our Story ↓
            </a>
          </div>
        </div>
      </section>

      {/* 2. Live Stats Bar */}
      <section className="stats-banner-container">
        <div className="stats-grid">
          {stats.map((stat, idx) => (
            <div key={idx} className="stat-card">
              <span className="stat-value">{stat.value}</span>
              <span className="stat-label">{stat.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Core Pillars / Why Choose NutriGo */}
      <section className="about-pillars-section">
        <div className="section-header-center">
          <span className="section-subtitle">WHY NUTRIGO</span>
          <h2 className="section-main-title">Crafted for Health, Built for Taste</h2>
        </div>
        <div className="pillars-grid">
          {pillars.map((pillar, idx) => (
            <div key={idx} className="pillar-card">
              <div className="pillar-icon-box">{pillar.icon}</div>
              <h3>{pillar.title}</h3>
              <p>{pillar.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Our Story Split Banner */}
      <section id="our-story" className="story-split-section">
        <div className="story-container">
          <div className="story-image-box">
            <img 
              src="https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=800&q=80" 
              alt="Fresh healthy salad prep" 
              className="story-img"
            />
            <div className="story-badge-floating">
              <FaCheckCircle className="check-icon" /> Guaranteed Fresh Every Day
            </div>
          </div>
          <div className="story-text-box">
            <span className="section-subtitle">OUR MISSION</span>
            <h2>Empowering Millions to Eat Better, Live Longer</h2>
            <p>
              Founded with a mission to eliminate compromise in fast food, NutriGo connects food lovers with top certified healthy kitchens.
            </p>
            <p>
              Whether you are managing keto, vegan, protein-rich, or low-calorie diets, our platform guarantees farm-fresh ingredients prepared with absolute hygienic excellence.
            </p>
            <div className="story-checklist">
              <div className="check-item"><FaUserCheck className="chk-icon" /> Certified Organic Sourcing</div>
              <div className="check-item"><FaUserCheck className="chk-icon" /> Real-time Socket.io Order Tracking</div>
              <div className="check-item"><FaUserCheck className="chk-icon" /> 100% Eco-Friendly Recyclable Packaging</div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Customer Reviews Carousel / Grid */}
      <section className="about-reviews-section">
        <div className="section-header-center">
          <span className="section-subtitle">TESTIMONIALS</span>
          <h2 className="section-main-title">Loved by Foodies & Wellness Experts</h2>
        </div>
        <div className="reviews-grid">
          {reviews.map((rev, idx) => (
            <div key={idx} className="about-review-card">
              <div className="review-card-header">
                <img src={rev.avatar} alt={rev.name} className="reviewer-avatar" />
                <div className="reviewer-info">
                  <h4>{rev.name}</h4>
                  <span>{rev.role}</span>
                </div>
              </div>
              <div className="stars-row">
                {[...Array(rev.rating)].map((_, i) => (
                  <FaStar key={i} className="star-filled" />
                ))}
              </div>
              <p className="review-comment">"{rev.comment}"</p>
            </div>
          ))}
        </div>
      </section>

      {/* 6. CTA Banner */}
      <section className="about-cta-banner">
        <div className="cta-inner">
          <h2>Ready to Fuel Your Body with Delicious Healthy Meals?</h2>
          <p>Join over 50,000+ foodies across India ordering fresh organic meals daily.</p>
          <Link to="/restaurants" className="cta-action-btn">
            Order Your First Meal Now <FaChevronRight style={{ fontSize: '0.85rem' }} />
          </Link>
        </div>
      </section>

    </div>
  );
};

export default AboutPage;