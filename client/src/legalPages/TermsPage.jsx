import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaFileContract, FaArrowLeft, FaUserShield, FaCreditCard, FaUndo, FaExclamationTriangle, FaHandshake, FaEnvelope } from 'react-icons/fa';
import '../assets/style/legalPages.css';

const TermsOfService = () => {
  const [activeAnchor, setActiveAnchor] = useState('#eligibility');

  useEffect(() => {
    document.title = "Terms of Service | NutriGo";
  }, []);

  return (
    <div className="legal-page">
      <div className="legal-container">
        <div className="legal-header">
          <div className="legal-header-top-row">
            <Link to="/" className="back-link">
              <FaArrowLeft /> Back to Home
            </Link>
            <span className="last-updated">Effective Date: {new Date().toLocaleDateString()}</span>
          </div>

          <div className="legal-title-row">
            <FaFileContract className="legal-header-icon" />
            <h1>Terms of Service</h1>
          </div>

          <p className="legal-intro">
            Welcome to NutriGo. By utilizing our mobile application, web dashboard, or API systems, you signify your compliance with these terms.
          </p>
        </div>

        <div className="legal-layout">
          {/* Sticky Sidebar Navigation */}
          <aside className="legal-sidebar">
            <div className="sidebar-title">Table of Contents</div>
            <a 
              href="#eligibility" 
              className={`sidebar-link ${activeAnchor === '#eligibility' ? 'active' : ''}`}
              onClick={() => setActiveAnchor('#eligibility')}
            >
              1. Eligibility
            </a>
            <a 
              href="#payments" 
              className={`sidebar-link ${activeAnchor === '#payments' ? 'active' : ''}`}
              onClick={() => setActiveAnchor('#payments')}
            >
              2. Payments
            </a>
            <a 
              href="#refunds" 
              className={`sidebar-link ${activeAnchor === '#refunds' ? 'active' : ''}`}
              onClick={() => setActiveAnchor('#refunds')}
            >
              3. Refunds
            </a>
            <a 
              href="#liability" 
              className={`sidebar-link ${activeAnchor === '#liability' ? 'active' : ''}`}
              onClick={() => setActiveAnchor('#liability')}
            >
              4. Liability
            </a>
            <a 
              href="#conduct" 
              className={`sidebar-link ${activeAnchor === '#conduct' ? 'active' : ''}`}
              onClick={() => setActiveAnchor('#conduct')}
            >
              5. Conduct
            </a>
          </aside>

          {/* Main Legal Content Flow */}
          <main className="legal-content-flow">
            <blockquote className="legal-quote">
              Transparency builds trust. Our Terms of Service are designed to ensure a secure, fair, and reliable dining experience for all NutriGo users, merchants, and delivery partners.
            </blockquote>

            <div id="eligibility" className="legal-section-card">
              <div className="legal-section-header">
                <div className="legal-section-num-icon"><FaUserShield /></div>
                <h2>1. Account Eligibility & Security</h2>
              </div>
              <ul>
                <li>Users must be at least 18 years old to create a registered account.</li>
                <li>All personal details uploaded during checkout must be accurate and up-to-date.</li>
                <li>You are fully responsible for maintaining secure access credentials for your account.</li>
                <li>Sharing credentials or misrepresenting identity will lead to immediate service suspension.</li>
              </ul>
            </div>

            <div id="payments" className="legal-section-card">
              <div className="legal-section-header">
                <div className="legal-section-num-icon"><FaCreditCard /></div>
                <h2>2. Orders, Cuisines & Payment Processing</h2>
              </div>
              <ul>
                <li>All product prices displayed in the application are listed in Indian Rupees (INR).</li>
                <li>We accept secure payments via major debit/credit cards, UPI networks, and digital wallets.</li>
                <li>Order fulfillment is subject to active restaurant partners' operating schedules.</li>
                <li>Estimated delivery times are predictions and are not strict guarantees.</li>
              </ul>
            </div>

            <div id="refunds" className="legal-section-card">
              <div className="legal-section-header">
                <div className="legal-section-num-icon"><FaUndo /></div>
                <h2>3. Cancellation & Refunds Policy</h2>
              </div>
              <ul>
                <li>Orders can be canceled within a strict grace period of 5 minutes from checkout.</li>
                <li>Cancellations are disabled once the restaurant partner updates status to "Preparing".</li>
                <li>Successful refunds take 5 to 7 business days to reach your original banking source.</li>
              </ul>
            </div>

            <div id="liability" className="legal-section-card">
              <div className="legal-section-header">
                <div className="legal-section-num-icon"><FaExclamationTriangle /></div>
                <h2>4. Limitation of Liability</h2>
              </div>
              <ul>
                <li>NutriGo acts as a connector and is not liable for food quality or allergies caused by food outlets.</li>
                <li>We are not responsible for delays caused by severe weather, local traffic accidents, or state blockades.</li>
                <li>Users with dietary issues or allergies must contact the respective kitchen before ordering.</li>
              </ul>
            </div>

            <div id="conduct" className="legal-section-card">
              <div className="legal-section-header">
                <div className="legal-section-num-icon"><FaHandshake /></div>
                <h2>5. Responsible Code of Conduct</h2>
              </div>
              <ul>
                <li>Abuse, prank ordering, spam reviews, or fraudulent activity is prohibited.</li>
                <li>Please treat delivery partners, drivers, and restaurant staff with utmost respect.</li>
                <li>Use NutriGo systems strictly in accordance with local regulations and digital commerce laws.</li>
              </ul>
            </div>

            <div className="legal-contact">
              <h3>Questions & Support</h3>
              <p>
                For any queries or formal compliance notices, reach our legal officer at:{' '}
                <a href="mailto:legal@nutrigo.com">
                  <FaEnvelope />
                  legal@nutrigo.com
                </a>
              </p>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default TermsOfService;
