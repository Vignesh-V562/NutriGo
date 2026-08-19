import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  FaLinkedinIn, 
  FaFacebookF, 
  FaTwitter, 
  FaYoutube, 
  FaApple,
  FaGooglePlay,
  FaPaperPlane,
  FaStar
} from 'react-icons/fa';

const Footer = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 4000);
    }
  };

  return (
    <footer className="swiggy-style-footer">
      <div className="footer-main-container">
        
        {/* Top Section: Newsletter / Subscription Card */}
        <div className="footer-newsletter-card">
          <div className="newsletter-text-content">
            <h3 className="newsletter-title">Ready to Eat Healthy & Delicious Meals?</h3>
            <p className="newsletter-sub">Subscribe for weekly healthy meal plans, exclusive offers & discounts.</p>
          </div>
          <form className="newsletter-input-box" onSubmit={handleSubscribe}>
            <input 
              type="email" 
              placeholder="Enter your email address..." 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <button type="submit" className="newsletter-submit-btn">
              {subscribed ? 'Subscribed! 🎉' : <><span>Subscribe</span> <FaPaperPlane /></>}
            </button>
          </form>
        </div>

        {/* Main 5-Column Grid */}
        <div className="footer-columns-grid">
          
          {/* Col 1: Brand Info & Trust Rating */}
          <div className="footer-col brand-col">
            <div className="footer-brand-logo">
              <span className="logo-text">NutriGo</span>
            </div>
            <p className="footer-tagline">
              Healthy eating made simple. Discover chef-prepared meals, organic ingredients, and lightning-fast delivery to your door.
            </p>
            <div className="trust-rating-badge">
              <div className="star-icons">
                <FaStar /><FaStar /><FaStar /><FaStar /><FaStar />
              </div>
              <span className="rating-text">4.9/5 rated by 50k+ foodies</span>
            </div>
          </div>

          {/* Col 2: Company */}
          <div className="footer-col">
            <h4 className="col-heading">Company</h4>
            <ul className="footer-menu-links">
              <li><Link to="/about">About Us</Link></li>
              <li><Link to="/about">Careers</Link></li>
              <li><Link to="/restaurants">NutriGo Gold</Link></li>
              <li><Link to="/restaurants">InstaMart Grocery</Link></li>
              <li><Link to="/about">Healthy Recipes</Link></li>
            </ul>
          </div>

          {/* Col 3: Contact & Support */}
          <div className="footer-col">
            <h4 className="col-heading">Contact & Support</h4>
            <ul className="footer-menu-links">
              <li><Link to="/contact">Help & Support</Link></li>
              <li><Link to="/contact">Partner With Us</Link></li>
              <li><Link to="/contact">Ride With Us</Link></li>
              <li><Link to="/contact">FAQ & Assistance</Link></li>
              <li><Link to="/contact">Contact Us</Link></li>
            </ul>
          </div>

          {/* Col 4: Legal & Policies */}
          <div className="footer-col">
            <h4 className="col-heading">Legal & Policies</h4>
            <ul className="footer-menu-links">
              <li><Link to="/terms">Terms & Conditions</Link></li>
              <li><Link to="/privacy">Cookie Policy</Link></li>
              <li><Link to="/privacy">Privacy Policy</Link></li>
              <li><Link to="/terms">Refund Policy</Link></li>
              <li><Link to="/privacy">Security Standards</Link></li>
            </ul>
          </div>

          {/* Col 5: Available In (2 sub-columns of 4+4 cities) */}
          <div className="footer-col available-col">
            <h4 className="col-heading">Available In</h4>
            <div className="cities-two-columns-grid">
              <ul className="footer-menu-links">
                <li><Link to="/restaurants">Bangalore</Link></li>
                <li><Link to="/restaurants">Gurgaon</Link></li>
                <li><Link to="/restaurants">Hyderabad</Link></li>
                <li><Link to="/restaurants">Delhi NCR</Link></li>
              </ul>
              <ul className="footer-menu-links">
                <li><Link to="/restaurants">Mumbai</Link></li>
                <li><Link to="/restaurants">Chennai</Link></li>
                <li><Link to="/restaurants">Pune</Link></li>
                <li><Link to="/restaurants">Kolkata</Link></li>
              </ul>
            </div>
          </div>

        </div>

        {/* Horizontal Divider Line */}
        <div className="footer-divider-line"></div>

        {/* Bottom Bar: Copyright (Left), Social Links (Center), App Download (Right) */}
        <div className="footer-bottom-bar">
          
          <p className="brand-copyright">
            &copy; {new Date().getFullYear()} NutriGo Technologies Ltd. All Rights Reserved.
          </p>

          <div className="footer-social-block">
            <span className="social-label">Follow Us:</span>
            <div className="social-links-row">
              <a href="#" aria-label="LinkedIn" title="Connect on LinkedIn" data-tooltip="LinkedIn" className="social-pill-btn linkedin"><FaLinkedinIn /></a>
              <a href="#" aria-label="Facebook" title="Follow us on Facebook" data-tooltip="Facebook" className="social-pill-btn facebook"><FaFacebookF /></a>
              <a href="#" aria-label="Twitter" title="Follow us on Twitter" data-tooltip="Twitter" className="social-pill-btn twitter"><FaTwitter /></a>
              <a href="#" aria-label="YouTube" className="social-pill-btn youtube" title="Subscribe on YouTube" data-tooltip="YouTube"><FaYoutube /></a>
            </div>
          </div>

          <div className="footer-apps-block">
            <a href="#" className="official-store-badge">
              <FaApple className="store-icon" />
              <div className="store-badge-details">
                <span className="store-subtitle">Download on the</span>
                <span className="store-title">App Store</span>
              </div>
            </a>
            <a href="#" className="official-store-badge">
              <FaGooglePlay className="store-icon" />
              <div className="store-badge-details">
                <span className="store-subtitle">GET IT ON</span>
                <span className="store-title">Google Play</span>
              </div>
            </a>
          </div>

        </div>

      </div>
    </footer>
  );
};

export default Footer;
