import React, { useState } from 'react';
import './Profile.css';

const Profile = ({ onNavigate, user, onUpdateUser }) => {
  const [editMode, setEditMode] = useState(false);
  const [profileData, setProfileData] = useState({
    name: user?.name || 'John Doe',
    email: user?.email || 'john@example.com',
    phone: user?.phone || '',
    occupation: user?.occupation || '',
    monthlyTarget: user?.monthlyTarget || '',
    savingsGoal: user?.savingsGoal || '',
    riskTolerance: user?.riskTolerance || 'moderate'
  });
  const [errors, setErrors] = useState({});

  const [financialGoals, setFinancialGoals] = useState([
    { id: 1, goal: 'Emergency Fund', target: 500000, current: 120000, deadline: '2025-12-31', icon: '🚨' },
    { id: 2, goal: 'Vacation Trip', target: 300000, current: 80000, deadline: '2025-06-30', icon: '✈️' },
    { id: 3, goal: 'Car Down Payment', target: 1000000, current: 250000, deadline: '2025-09-30', icon: '🚗' }
  ]);

  const validateEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  const validatePhone = (phone) => {
    const re = /^[6-9]\d{9}$/; // Indian phone number
    return re.test(phone);
  };

  const validateForm = () => {
    const newErrors = {};

    if (!profileData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!profileData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!validateEmail(profileData.email)) {
      newErrors.email = 'Please enter a valid email';
    }

    if (profileData.phone && !validatePhone(profileData.phone)) {
      newErrors.phone = 'Please enter a valid 10-digit Indian phone number';
    }

    if (profileData.monthlyTarget && parseFloat(profileData.monthlyTarget) <= 0) {
      newErrors.monthlyTarget = 'Please enter a valid amount';
    }

    if (profileData.savingsGoal && parseFloat(profileData.savingsGoal) <= 0) {
      newErrors.savingsGoal = 'Please enter a valid amount';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e) => {
    setProfileData({
      ...profileData,
      [e.target.name]: e.target.value
    });
    // Clear error for this field when user starts typing
    if (errors[e.target.name]) {
      setErrors({
        ...errors,
        [e.target.name]: ''
      });
    }
  };

  const saveProfile = () => {
    if (validateForm()) {
      onUpdateUser(profileData);
      setEditMode(false);
    }
  };

  const getProgressPercentage = (current, target) => {
    return Math.min((current / target) * 100, 100);
  };

  const getProgressColor = (percentage) => {
    if (percentage >= 80) return '#00ff88';
    if (percentage >= 50) return '#00d4ff';
    if (percentage >= 25) return '#ffa726';
    return '#ff6b6b';
  };

  return (
    <div className="profile-page">
      <nav className="profile-nav">
        <div className="nav-left">
          <h2>Profile & Settings</h2>
        </div>
        <div className="nav-actions">
          <button onClick={() => onNavigate('dashboard')} className="nav-btn">
            ← Dashboard
          </button>
        </div>
      </nav>

      <div className="profile-content">
        <div className="profile-section">
          <div className="profile-header">
            <div className="profile-avatar">
              {profileData.name.charAt(0).toUpperCase()}
            </div>
            <div className="profile-info">
              <h3>{profileData.name}</h3>
              <p>{profileData.email}</p>
              {!editMode && (
                <button onClick={() => setEditMode(true)} className="edit-btn">
                  ✏️ Edit Profile
                </button>
              )}
            </div>
          </div>

          <div className="profile-form">
            {editMode ? (
              <div className="edit-form">
                <div className="form-grid">
                  <div className="form-group">
                    <label>Full Name *</label>
                    <input
                      type="text"
                      name="name"
                      value={profileData.name}
                      onChange={handleInputChange}
                      className={`input-field ${errors.name ? 'error' : ''}`}
                      placeholder="Enter your full name"
                    />
                    {errors.name && <span className="error-message">{errors.name}</span>}
                  </div>

                  <div className="form-group">
                    <label>Email *</label>
                    <input
                      type="email"
                      name="email"
                      value={profileData.email}
                      onChange={handleInputChange}
                      className={`input-field ${errors.email ? 'error' : ''}`}
                      placeholder="Enter your email"
                    />
                    {errors.email && <span className="error-message">{errors.email}</span>}
                  </div>

                  <div className="form-group">
                    <label>Phone Number</label>
                    <input
                      type="tel"
                      name="phone"
                      value={profileData.phone}
                      onChange={handleInputChange}
                      className={`input-field ${errors.phone ? 'error' : ''}`}
                      placeholder="Enter 10-digit phone number"
                      maxLength="10"
                    />
                    {errors.phone && <span className="error-message">{errors.phone}</span>}
                  </div>

                  <div className="form-group">
                    <label>Occupation</label>
                    <input
                      type="text"
                      name="occupation"
                      value={profileData.occupation}
                      onChange={handleInputChange}
                      className="input-field"
                      placeholder="Enter your occupation"
                    />
                  </div>

                  <div className="form-group">
                    <label>Monthly Savings Target</label>
                    <div className="currency-input-wrapper">
                      <span className="currency-symbol">₹</span>
                      <input
                        type="number"
                        name="monthlyTarget"
                        value={profileData.monthlyTarget}
                        onChange={handleInputChange}
                        className={`input-field currency-input ${errors.monthlyTarget ? 'error' : ''}`}
                        placeholder="Enter monthly target"
                      />
                    </div>
                    {errors.monthlyTarget && <span className="error-message">{errors.monthlyTarget}</span>}
                  </div>

                  <div className="form-group">
                    <label>Annual Savings Goal</label>
                    <div className="currency-input-wrapper">
                      <span className="currency-symbol">₹</span>
                      <input
                        type="number"
                        name="savingsGoal"
                        value={profileData.savingsGoal}
                        onChange={handleInputChange}
                        className={`input-field currency-input ${errors.savingsGoal ? 'error' : ''}`}
                        placeholder="Enter annual goal"
                      />
                    </div>
                    {errors.savingsGoal && <span className="error-message">{errors.savingsGoal}</span>}
                  </div>

                  <div className="form-group">
                    <label>Risk Tolerance</label>
                    <select
                      name="riskTolerance"
                      value={profileData.riskTolerance}
                      onChange={handleInputChange}
                      className="input-field"
                    >
                      <option value="conservative">🛡️ Conservative</option>
                      <option value="moderate">⚖️ Moderate</option>
                      <option value="aggressive">🚀 Aggressive</option>
                    </select>
                  </div>
                </div>

                <div className="form-actions">
                  <button onClick={saveProfile} className="save-btn">
                    💾 Save Changes
                  </button>
                  <button onClick={() => {
                    setEditMode(false);
                    setErrors({});
                  }} className="cancel-btn">
                    ❌ Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="profile-display">
                <div className="info-grid">
                  <div className="info-item">
                    <label>📞 Phone</label>
                    <p>{profileData.phone || 'Not provided'}</p>
                  </div>
                  <div className="info-item">
                    <label>💼 Occupation</label>
                    <p>{profileData.occupation || 'Not provided'}</p>
                  </div>
                  <div className="info-item">
                    <label>🎯 Monthly Target</label>
                    <p>{profileData.monthlyTarget ? `₹${parseInt(profileData.monthlyTarget).toLocaleString('en-IN')}` : 'Not set'}</p>
                  </div>
                  <div className="info-item">
                    <label>💰 Annual Goal</label>
                    <p>{profileData.savingsGoal ? `₹${parseInt(profileData.savingsGoal).toLocaleString('en-IN')}` : 'Not set'}</p>
                  </div>
                  <div className="info-item full-width">
                    <label>📊 Risk Tolerance</label>
                    <span className={`risk-badge ${profileData.riskTolerance}`}>
                      {profileData.riskTolerance === 'conservative' && '🛡️ Conservative'}
                      {profileData.riskTolerance === 'moderate' && '⚖️ Moderate'}
                      {profileData.riskTolerance === 'aggressive' && '🚀 Aggressive'}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="goals-section">
          <h3>🎯 Financial Goals</h3>
          <div className="goals-list">
            {financialGoals.map(goal => {
              const percentage = getProgressPercentage(goal.current, goal.target);
              const progressColor = getProgressColor(percentage);
              const remaining = goal.target - goal.current;
              
              return (
                <div key={goal.id} className="goal-item">
                  <div className="goal-header">
                    <div className="goal-title">
                      <span className="goal-icon">{goal.icon}</span>
                      <h4>{goal.goal}</h4>
                    </div>
                    <span className="goal-deadline">📅 {new Date(goal.deadline).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                  </div>
                  
                  <div className="goal-stats">
                    <div className="stat">
                      <span className="stat-label">Current</span>
                      <span className="stat-value">₹{goal.current.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="stat">
                      <span className="stat-label">Target</span>
                      <span className="stat-value">₹{goal.target.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="stat">
                      <span className="stat-label">Remaining</span>
                      <span className="stat-value remaining">₹{remaining.toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                  
                  <div className="goal-progress">
                    <div className="progress-bar">
                      <div 
                        className="progress-fill"
                        style={{ 
                          width: `${percentage}%`, 
                          backgroundColor: progressColor 
                        }}
                      >
                        <span className="progress-text-inside">{percentage.toFixed(1)}%</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="settings-section">
          <h3>⚙️ App Preferences</h3>
          <div className="settings-list">
            <div className="setting-item">
              <div className="setting-info">
                <span className="setting-icon">📧</span>
                <div>
                  <label>Email Notifications</label>
                  <p>Receive updates about your financial activities</p>
                </div>
              </div>
              <label className="toggle-switch">
                <input type="checkbox" defaultChecked />
                <span className="slider"></span>
              </label>
            </div>
            <div className="setting-item">
              <div className="setting-info">
                <span className="setting-icon">📊</span>
                <div>
                  <label>Monthly Reports</label>
                  <p>Get detailed monthly financial reports</p>
                </div>
              </div>
              <label className="toggle-switch">
                <input type="checkbox" defaultChecked />
                <span className="slider"></span>
              </label>
            </div>
            <div className="setting-item">
              <div className="setting-info">
                <span className="setting-icon">⚠️</span>
                <div>
                  <label>Budget Alerts</label>
                  <p>Get notified when exceeding budget limits</p>
                </div>
              </div>
              <label className="toggle-switch">
                <input type="checkbox" />
                <span className="slider"></span>
              </label>
            </div>
            <div className="setting-item">
              <div className="setting-info">
                <span className="setting-icon">🔒</span>
                <div>
                  <label>Two-Factor Authentication</label>
                  <p>Add an extra layer of security to your account</p>
                </div>
              </div>
              <label className="toggle-switch">
                <input type="checkbox" />
                <span className="slider"></span>
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;