import React, { useState } from 'react';
import { 
  FaMapMarkerAlt, FaPhoneAlt, FaEnvelope, FaClock, 
  FaFacebookF, FaTwitter, FaInstagram, FaLinkedinIn, FaYoutube,
  FaChevronDown, FaChevronUp, FaPaperPlane, FaCheckCircle, FaComments,
  FaHandshake, FaChevronRight 
} from 'react-icons/fa';
import './ContactPage.css';

const ContactPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: 'General Inquiry',
    message: ''
  });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [activeFaq, setActiveFaq] = useState(null);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitted(true);
    setFormData({
      name: '',
      email: '',
      subject: 'General Inquiry',
      message: ''
    });

    setTimeout(() => {
      setIsSubmitted(false);
    }, 5000);
  };

  const toggleFaq = (index) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  const faqs = [
    {
      question: "How do I track my order live?",
      answer: "You can track your order in real time on the 'Your Orders' page. Click 'Track Order' on any active order to see instant Socket.io state updates from kitchen prep to delivery!"
    },
    {
      question: "What payment options are supported on NutriGo?",
      answer: "We support instant UPI (Google Pay, PhonePe, Paytm), All major Credit & Debit cards, Netbanking, and Cash on Delivery."
    },
    {
      question: "Can I customize or modify my order after placing it?",
      answer: "Order modifications can be requested within 5 minutes of placing the order by reaching out to our 24/7 live support team."
    },
    {
      question: "What are NutriGo's delivery operating hours?",
      answer: "We deliver 24/7 across major metro cities! Late night healthy cravings are fully covered with express 30-45 minute delivery."
    },
    {
      question: "How do partner restaurants register on NutriGo?",
      answer: "Food outlets and cloud kitchens can apply directly via our Partner Portal or by emailing partners@nutrigo.com with kitchen details."
    },
    {
      question: "How can I speak to a live customer care executive?",
      answer: "Our 24/7 customer support hotline is reachable at +91 (800) 123-4567, or via email at support@nutrigo.com with guaranteed response under 15 minutes."
    }
  ];

  return (
    <div className="contact-page">
      
      {/* 1. Hero Section */}
      <section className="contact-hero-section">
        <div className="hero-content-wrapper">
          <span className="hero-badge">
            <FaComments className="badge-icon" /> 24/7 Customer Assistance & Support
          </span>
          <h1 className="hero-title">Get in Touch with NutriGo</h1>
          <p className="hero-description">
            Have questions about your order, dietary meal plans, or restaurant partnerships? Our support team is ready to help you anytime.
          </p>
        </div>
      </section>

      {/* 2. Top Quick Contact Info Cards */}
      <section className="contact-info-cards-container">
        <div className="info-cards-grid">
          
          <div className="contact-info-card">
            <div className="card-icon-box icon-red"><FaMapMarkerAlt /></div>
            <div className="card-content">
              <h3>Headquarters</h3>
              <p>123 Nutrition Street, Food Valley<br />Chennai, TN 603103, India</p>
            </div>
          </div>

          <div className="contact-info-card">
            <div className="card-icon-box icon-green"><FaPhoneAlt /></div>
            <div className="card-content">
              <h3>Customer Phone</h3>
              <p>+91 (800) 123-4567 (Toll Free)<br />+91 (800) 765-4321 (Business)</p>
            </div>
          </div>

          <div className="contact-info-card">
            <div className="card-icon-box icon-blue"><FaEnvelope /></div>
            <div className="card-content">
              <h3>Email Support</h3>
              <p>support@nutrigo.com<br />partners@nutrigo.com</p>
            </div>
          </div>

          <div className="contact-info-card">
            <div className="card-icon-box icon-purple"><FaClock /></div>
            <div className="card-content">
              <h3>Service Hours</h3>
              <p>24/7 Order & Live Support<br />Mon - Sun: Round the Clock</p>
            </div>
          </div>

        </div>
      </section>

      {/* 3. Form & Social Sidebar Section */}
      <section className="contact-main-grid-section">
        <div className="contact-grid-container">
          
          {/* Left Column: Form */}
          <div className="contact-form-card">
            <div className="form-card-header">
              <h2>Send Us a Message</h2>
              <p>Fill out the form below and we'll get back to you in under 15 minutes.</p>
            </div>

            <form onSubmit={handleSubmit} className="contact-actual-form">
              
              <div className="form-row-2">
                <div className="form-group-modern">
                  <label htmlFor="name">Full Name *</label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    placeholder="John Doe"
                  />
                </div>

                <div className="form-group-modern">
                  <label htmlFor="email">Email Address *</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    placeholder="john@example.com"
                  />
                </div>
              </div>

              <div className="form-group-modern">
                <label htmlFor="subject">Subject / Inquiry Type *</label>
                <select
                  id="subject"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  className="subject-select"
                >
                  <option value="General Inquiry">General Inquiry</option>
                  <option value="Order Status & Help">Order Status & Help</option>
                  <option value="Dietary & Menu Customization">Dietary & Menu Customization</option>
                  <option value="Restaurant Partnership">Restaurant Partnership</option>
                  <option value="Feedback & Suggestions">Feedback & Suggestions</option>
                </select>
              </div>

              <div className="form-group-modern">
                <label htmlFor="message">Your Message *</label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  rows="3"
                  required
                  placeholder="How can we help you today?"
                ></textarea>
              </div>

              <button type="submit" className="submit-contact-btn">
                <FaPaperPlane /> Send Message
              </button>

              {isSubmitted && (
                <div className="contact-success-alert">
                  <FaCheckCircle className="alert-icon" />
                  <div>
                    <h4>Message Sent Successfully!</h4>
                    <p>Thank you for contacting NutriGo. Our team will respond shortly.</p>
                  </div>
                </div>
              )}

            </form>
          </div>

          {/* Right Column: Connect, Live Support & Partner Card */}
          <div className="contact-sidebar">
            
            {/* Card 1: Social Links */}
            <div className="sidebar-connect-card">
              <h3>Connect With Us</h3>
              <p>Follow NutriGo on social media for daily healthy recipes, promo codes, and nutrition tips!</p>
              
              <div className="social-links-row">
                <a href="#" aria-label="LinkedIn" title="Connect on LinkedIn" data-tooltip="LinkedIn" className="social-pill-btn linkedin"><FaLinkedinIn /></a>
                <a href="#" aria-label="Facebook" title="Follow us on Facebook" data-tooltip="Facebook" className="social-pill-btn facebook"><FaFacebookF /></a>
                <a href="#" aria-label="Twitter" title="Follow us on Twitter" data-tooltip="Twitter" className="social-pill-btn twitter"><FaTwitter /></a>
                <a href="#" aria-label="YouTube" title="Subscribe on YouTube" data-tooltip="YouTube" className="social-pill-btn youtube"><FaYoutube /></a>
              </div>
            </div>

            {/* Card 2: Live Chat */}
            <div className="sidebar-help-box">
              <div className="card-top-bar">
                <div className="help-box-icon"><FaComments /></div>
                <span className="live-beacon-tag">● Live 24/7</span>
              </div>
              <h4>Need Instant Live Support?</h4>
              <p>Our customer assistance team is available round the clock in the app to resolve any order queries.</p>
              <button className="sidebar-chat-action-btn" onClick={() => alert("Live Chat is active! You can also email support@nutrigo.com for instant response.")}>
                <FaComments /> Start Live Chat
              </button>
            </div>

            {/* Card 3: Partner Inquiries */}
            <div className="sidebar-partner-card">
              <div className="partner-card-header">
                <div className="partner-icon-box"><FaHandshake /></div>
                <div className="partner-title-group">
                  <h4>Partner With NutriGo</h4>
                  <span className="partner-subtitle-tag">Grow your kitchen business</span>
                </div>
              </div>
              <p>Own a restaurant or cloud kitchen? Join 500+ top culinary partners reaching 50,000+ foodies across India.</p>
              <a href="mailto:partners@nutrigo.com" className="partner-action-btn">
                Become a Partner <FaChevronRight style={{ fontSize: '0.75rem' }} />
              </a>
            </div>

          </div>

        </div>
      </section>

      {/* 4. FAQ Accordion Section */}
      <section className="contact-faq-section">
        <div className="faq-container">
          <div className="section-header-center">
            <span className="section-subtitle">GOT QUESTIONS?</span>
            <h2 className="section-main-title">Frequently Asked Questions</h2>
          </div>

          <div className="faq-accordion-list">
            {faqs.map((faq, index) => {
              const isOpen = activeFaq === index;
              return (
                <div
                  key={index}
                  className={`faq-accordion-item ${isOpen ? 'open' : ''}`}
                  onClick={() => toggleFaq(index)}
                >
                  <div className="faq-question-header">
                    <h3>{faq.question}</h3>
                    <div className="faq-toggle-icon">
                      {isOpen ? <FaChevronUp /> : <FaChevronDown />}
                    </div>
                  </div>
                  {isOpen && (
                    <div className="faq-answer-body">
                      <p>{faq.answer}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

    </div>
  );
};

export default ContactPage;