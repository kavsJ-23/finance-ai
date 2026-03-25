import React from 'react';
import './Homepage.css';

const Homepage = ({ onNavigate }) => {
  return (
    <div className="homepage">
      <nav className="navbar">
        <div className="nav-brand">
          <h2>FinanceAI</h2>
        </div>
        <div className="nav-links">
          <button onClick={() => onNavigate('login')} className="btn-primary">
            Get Started
          </button>
        
        </div>
      </nav>

      <main className="hero-section">
        <div className="hero-content">
          <h1>Smart Financial Planning Made Simple</h1>
          <p className="hero-subtitle">
            Take control of your finances with AI-powered insights. Track income, 
            manage expenses, and optimize your savings strategy.
          </p>
          <div className="hero-features">
            <div className="feature">
              <div className="feature-icon">📊</div>
              <h3>Smart Analytics</h3>
              <p>Visual insights into your spending patterns</p>
            </div>
            <div className="feature">
              <div className="feature-icon">💰</div>
              <h3>Savings Goals</h3>
              <p>AI-recommended savings based on your income</p>
            </div>
            <div className="feature">
              <div className="feature-icon">📈</div>
              <h3>Growth Tracking</h3>
              <p>Monitor your financial progress over time</p>
            </div>
          </div>
          <button 
            onClick={() => onNavigate('login')} 
            className="btn-hero"
          >
            Start Your Financial Journey
          </button>
        </div>
      </main>

      <footer className="footer">
        <p>&copy; 2025 FinanceAI. Empowering your financial future.</p>
      </footer>
    </div>
  );
};

export default Homepage;