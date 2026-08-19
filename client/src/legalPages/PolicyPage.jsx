import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaShieldAlt, FaArrowLeft, FaDatabase, FaCogs, FaLock, FaEnvelope } from 'react-icons/fa';
import '../assets/style/legalPages.css';

const PrivacyPolicy = () => {
  const [activeAnchor, setActiveAnchor] = useState('#collect');

  useEffect(() => {
    document.title = "Privacy Policy | NutriGo";
  }, []);

  return (
    <div className="legal-page">
      <div className="legal-container">
        <div className="legal-header">
          <div className="legal-header-top-row">
            <Link to="/" className="back-link">
              <FaArrowLeft /> Back to Home
            </Link>
            <span className="last-updated">Last updated: {new Date().toLocaleDateString()}</span>
          </div>

          <div className="legal-title-row">
            <FaShieldAlt className="legal-header-icon" />
            <h1>Privacy Policy</h1>
          </div>

          <p className="legal-intro">
            At NutriGo, your privacy is our top priority. This policy outlines how we collect, protect, and use your personal information.
          </p>
        </div>

        <div className="legal-layout">
          {/* Sticky Sidebar Navigation */}
          <aside className="legal-sidebar">
            <div className="sidebar-title">Table of Contents</div>
            <a 
              href="#collect" 
              className={`sidebar-link ${activeAnchor === '#collect' ? 'active' : ''}`}
              onClick={() => setActiveAnchor('#collect')}
            >
              1. Data Collection
            </a>
            <a 
              href="#usage" 
              className={`sidebar-link ${activeAnchor === '#usage' ? 'active' : ''}`}
              onClick={() => setActiveAnchor('#usage')}
            >
              2. Data Usage
            </a>
            <a 
              href="#security" 
              className={`sidebar-link ${activeAnchor === '#security' ? 'active' : ''}`}
              onClick={() => setActiveAnchor('#security')}
            >
              3. Data Security
            </a>
            <a 
              href="#contact" 
              className={`sidebar-link ${activeAnchor === '#contact' ? 'active' : ''}`}
              onClick={() => setActiveAnchor('#contact')}
            >
              4. Contact Us
            </a>
          </aside>

          {/* Main Legal Content Flow */}
          <main className="legal-content-flow">
            <div id="collect" className="legal-section-card">
              <div className="legal-section-header">
                <div className="legal-section-num-icon"><FaDatabase /></div>
                <h2>1. Information We Collect</h2>
              </div>
              <p>When you use NutriGo to order food or browse, we may collect the following details:</p>
              <ul>
                <li>Personal identifiers (your full name, active email address, and phone number)</li>
                <li>Delivery address details to route courier drivers accurately</li>
                <li>Payment data (processed securely using state-of-the-art PCI-DSS payment gateways)</li>
                <li>Device logs, browser types, and general location details</li>
              </ul>
            </div>

            <div id="usage" className="legal-section-card">
              <div className="legal-section-header">
                <div className="legal-section-num-icon"><FaCogs /></div>
                <h2>2. How We Use Your Information</h2>
              </div>
              <p>We leverage collected information to deliver and continuously optimize our services:</p>
              <ul>
                <li>Fulfill and track your live food orders with restaurants</li>
                <li>Optimize delivery routes and estimate arrival schedules</li>
                <li>Send order status updates via push notifications, email, or SMS</li>
                <li>Provide active, 24/7 customer support and resolve disputes</li>
                <li>Send newsletters and promotional discount codes (fully optional; opt-out anytime)</li>
              </ul>
            </div>

            <div id="security" className="legal-section-card">
              <div className="legal-section-header">
                <div className="legal-section-num-icon"><FaLock /></div>
                <h2>3. Security & Integrity Measures</h2>
              </div>
              <p>We deploy high-grade technical safeguards to keep your personal data strictly secure:</p>
              <ul>
                <li>SSL/TLS web encryption on all endpoints and databases</li>
                <li>Zero-tolerance policy on unauthorized developer access</li>
                <li>Regular security audits and credential rotation routines</li>
              </ul>
            </div>

            <div id="contact" className="legal-contact">
              <h3>Need Clarification?</h3>
              <p>
                If you have questions about your privacy, email us at:{' '}
                <a href="mailto:privacy@nutrigo.com">
                  <FaEnvelope />
                  privacy@nutrigo.com
                </a>
              </p>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;