import React, { useState, useEffect } from 'react';
import './Dashboard.css';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

// Get token from localStorage
const getAuthToken = () => {
  return localStorage.getItem('token');
};

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
});

// Add token to every request
api.interceptors.request.use((config) => {
  const token = getAuthToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const Dashboard = ({ onNavigate, user }) => {
  const [income, setIncome] = useState('');
  const [expenses, setExpenses] = useState([]);
  const [newExpense, setNewExpense] = useState({ 
    amount: '', 
    category: 'food',
    date: new Date().toISOString().split('T')[0]
  });
  const [financialData, setFinancialData] = useState(null);
  const [editingExpense, setEditingExpense] = useState(null);
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const expenseCategories = [
    { value: 'food', label: '🍽️ Food & Dining', color: '#FF6B6B' },
    { value: 'transport', label: '🚗 Transportation', color: '#4ECDC4' },
    { value: 'utilities', label: '⚡ Utilities', color: '#45B7D1' },
    { value: 'entertainment', label: '🎬 Entertainment', color: '#96CEB4' },
    { value: 'shopping', label: '🛍️ Shopping', color: '#FECA57' },
    { value: 'health', label: '🏥 Healthcare', color: '#FF9FF3' },
    { value: 'education', label: '📚 Education', color: '#54A0FF' },
    { value: 'rent', label: '🏠 Rent/Housing', color: '#5F27CD' },
    { value: 'insurance', label: '🛡️ Insurance', color: '#00D2D3' },
    { value: 'other', label: '📦 Other', color: '#C7ECEE' }
  ];

  // Load expenses from backend when component mounts
  useEffect(() => {
    loadExpenses();
  }, []);

  const loadExpenses = async () => {
    try {
      const response = await api.get('/finance/expenses');
      const loadedExpenses = response.data.map(exp => ({
        ...exp,
        id: exp._id,
        name: getCategoryInfo(exp.category).label
      }));
      setExpenses(loadedExpenses);
    } catch (error) {
      console.error('Error loading expenses:', error);
      // If unauthorized, redirect to login
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        onNavigate('login');
      }
    }
  };

  const addExpense = async () => {
    const newErrors = {};
    
    if (!newExpense.amount || parseFloat(newExpense.amount) <= 0) {
      newErrors.amount = 'Please enter a valid amount';
    }
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    
    setLoading(true);
    try {
      const response = await api.post('/finance/expense', {
        name: getCategoryInfo(newExpense.category).label,
        amount: parseFloat(newExpense.amount),
        category: newExpense.category,
        date: newExpense.date
      });

      const expense = {
        ...response.data.expense,
        id: response.data.expense._id,
        name: getCategoryInfo(newExpense.category).label
      };
      
      setExpenses([...expenses, expense]);
      setNewExpense({ 
        amount: '', 
        category: 'food',
        date: new Date().toISOString().split('T')[0]
      });
      setShowAddExpense(false);
      setErrors({});
    } catch (error) {
      console.error('Error adding expense:', error);
      setErrors({ amount: 'Failed to add expense. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const removeExpense = async (id) => {
    try {
      await api.delete(`/finance/expense/${id}`);
      setExpenses(expenses.filter(expense => expense.id !== id));
    } catch (error) {
      console.error('Error deleting expense:', error);
      alert('Failed to delete expense. Please try again.');
    }
  };

  const startEditExpense = (expense) => {
    setEditingExpense({...expense});
  };

  const saveEditExpense = async () => {
    if (editingExpense.amount && parseFloat(editingExpense.amount) > 0) {
      try {
        await api.put(`/finance/expense/${editingExpense.id}`, {
          name: getCategoryInfo(editingExpense.category).label,
          amount: parseFloat(editingExpense.amount),
          category: editingExpense.category,
          date: editingExpense.date
        });

        setExpenses(expenses.map(exp => 
          exp.id === editingExpense.id ? {
            ...editingExpense, 
            amount: parseFloat(editingExpense.amount),
            name: getCategoryInfo(editingExpense.category).label
          } : exp
        ));
        setEditingExpense(null);
      } catch (error) {
        console.error('Error updating expense:', error);
        alert('Failed to update expense. Please try again.');
      }
    }
  };

  const cancelEditExpense = () => {
    setEditingExpense(null);
  };

  const calculateFinancials = () => {
    if (!income || parseFloat(income) <= 0) {
      setErrors({ income: 'Please enter a valid income amount' });
      return;
    }
    
    setErrors({});
    
    const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);
    const monthlyIncome = parseFloat(income);
    const remainingIncome = monthlyIncome - totalExpenses;
    const recommendedSavings = Math.max(remainingIncome * 0.2, 0);
    const availableSpending = Math.max(remainingIncome - recommendedSavings, 0);

    // Calculate category-wise expenses
    const categoryTotals = expenses.reduce((acc, exp) => {
      acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
      return acc;
    }, {});

    setFinancialData({
      income: monthlyIncome,
      totalExpenses,
      remainingIncome,
      recommendedSavings,
      availableSpending,
      categoryTotals,
      expensePercentage: (totalExpenses / monthlyIncome) * 100,
      savingsPercentage: (recommendedSavings / monthlyIncome) * 100
    });
  };

  const getCategoryInfo = (categoryValue) => {
    return expenseCategories.find(cat => cat.value === categoryValue) || expenseCategories[expenseCategories.length - 1];
  };

  const PieChart = ({ data }) => {
    if (!data || data.totalExpenses === 0) return (
      <div className="no-data">
        <p>Add expenses to see visualization</p>
      </div>
    );

    const total = data.income;
    const expensePercentage = (data.totalExpenses / total) * 100;
    const savingsPercentage = (data.recommendedSavings / total) * 100;
    const spendingPercentage = (data.availableSpending / total) * 100;

    const createPath = (percentage, offset = 0) => {
      const angle = (percentage / 100) * 360;
      const startAngle = offset - 90;
      const endAngle = startAngle + angle;
      
      const x1 = 50 + 40 * Math.cos((Math.PI * startAngle) / 180);
      const y1 = 50 + 40 * Math.sin((Math.PI * startAngle) / 180);
      const x2 = 50 + 40 * Math.cos((Math.PI * endAngle) / 180);
      const y2 = 50 + 40 * Math.sin((Math.PI * endAngle) / 180);
      
      const largeArc = angle > 180 ? 1 : 0;
      
      return `M 50 50 L ${x1} ${y1} A 40 40 0 ${largeArc} 1 ${x2} ${y2} Z`;
    };

    return (
      <div className="chart-wrapper">
        <div className="pie-chart-container">
          <svg viewBox="0 0 100 100" className="pie-chart">
            <path d={createPath(expensePercentage, 0)} fill="#ff6b6b" />
            <path d={createPath(savingsPercentage, expensePercentage)} fill="#4ecdc4" />
            <path d={createPath(spendingPercentage, expensePercentage + savingsPercentage)} fill="#45b7d1" />
          </svg>
          <div className="chart-center">
            <span className="chart-total">₹{total.toLocaleString('en-IN')}</span>
            <span className="chart-label">Total Income</span>
          </div>
        </div>
        <div className="chart-legend">
          <div className="legend-item">
            <span className="legend-color" style={{backgroundColor: '#ff6b6b'}}></span>
            <span>Expenses ({expensePercentage.toFixed(1)}%)</span>
            <strong>₹{data.totalExpenses.toLocaleString('en-IN')}</strong>
          </div>
          <div className="legend-item">
            <span className="legend-color" style={{backgroundColor: '#4ecdc4'}}></span>
            <span>Recommended Savings ({savingsPercentage.toFixed(1)}%)</span>
            <strong>₹{data.recommendedSavings.toLocaleString('en-IN')}</strong>
          </div>
          <div className="legend-item">
            <span className="legend-color" style={{backgroundColor: '#45b7d1'}}></span>
            <span>Available Spending ({spendingPercentage.toFixed(1)}%)</span>
            <strong>₹{data.availableSpending.toLocaleString('en-IN')}</strong>
          </div>
        </div>
      </div>
    );
  };

  const ExpensesBreakdown = ({ data }) => {
    if (!data || Object.keys(data.categoryTotals).length === 0) return null;

    return (
      <div className="expenses-breakdown">
        <h4>Expense Categories</h4>
        <div className="category-list">
          {Object.entries(data.categoryTotals)
            .sort(([,a], [,b]) => b - a)
            .map(([category, amount]) => {
              const categoryInfo = getCategoryInfo(category);
              const percentage = (amount / data.totalExpenses) * 100;
              return (
                <div key={category} className="category-item">
                  <div className="category-header">
                    <span className="category-name">{categoryInfo.label}</span>
                    <span className="category-amount">₹{amount.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="category-bar">
                    <div 
                      className="category-progress"
                      style={{ 
                        width: `${percentage}%`,
                        backgroundColor: categoryInfo.color 
                      }}
                    ></div>
                  </div>
                  <span className="category-percentage">{percentage.toFixed(1)}%</span>
                </div>
              );
            })}
        </div>
      </div>
    );
  };

  return (
    <div className="dashboard">
      <nav className="dashboard-nav">
        <div className="nav-left">
          <h2>FinanceAI Dashboard</h2>
          <span className="welcome-text">Welcome back, {user?.name || 'User'}!</span>
        </div>
        <div className="nav-actions">
          <button onClick={() => onNavigate('profile')} className="nav-btn profile-btn">
            👤 Profile
          </button>
          <button onClick={() => {
            localStorage.removeItem('token');
            onNavigate('home');
          }} className="nav-btn logout-btn">
            🚪 Logout
          </button>
        </div>
      </nav>

      <div className="dashboard-content">
        <div className="input-section">
          <div className="income-section">
            <div className="section-header">
              <h3>💰 Monthly Income</h3>
              <p>Enter your total monthly income to get started</p>
            </div>
            <div className="income-input-wrapper">
              <span className="currency-symbol">₹</span>
              <input
                type="number"
                value={income}
                onChange={(e) => {
                  setIncome(e.target.value);
                  if (errors.income) setErrors({});
                }}
                placeholder="Enter your monthly income"
                className={`income-input ${errors.income ? 'error' : ''}`}
              />
            </div>
            {errors.income && <span className="error-message">{errors.income}</span>}
          </div>

          <div className="expenses-section">
            <div className="section-header">
              <h3>📊 Monthly Expenses</h3>
              <button 
                onClick={() => setShowAddExpense(true)} 
                className="add-expense-btn"
              >
                + Add Expense
              </button>
            </div>

            {showAddExpense && (
              <div className="add-expense-form">
                <div className="expense-form-grid">
                  <div className="amount-input-wrapper">
                    <span className="currency-symbol">₹</span>
                    <input
                      type="number"
                      value={newExpense.amount}
                      onChange={(e) => {
                        setNewExpense({...newExpense, amount: e.target.value});
                        if (errors.amount) setErrors({});
                      }}
                      placeholder="Amount"
                      className={`expense-input amount-input ${errors.amount ? 'error' : ''}`}
                    />
                  </div>
                  <select
                    value={newExpense.category}
                    onChange={(e) => setNewExpense({...newExpense, category: e.target.value})}
                    className="expense-input"
                  >
                    {expenseCategories.map(cat => (
                      <option key={cat.value} value={cat.value}>{cat.label}</option>
                    ))}
                  </select>
                  <input
                    type="date"
                    value={newExpense.date}
                    onChange={(e) => setNewExpense({...newExpense, date: e.target.value})}
                    className="expense-input"
                  />
                </div>
                {errors.amount && <span className="error-message">{errors.amount}</span>}
                <div className="form-actions">
                  <button onClick={addExpense} className="save-btn" disabled={loading}>
                    {loading ? '⏳ Saving...' : '💾 Save'}
                  </button>
                  <button onClick={() => {
                    setShowAddExpense(false);
                    setErrors({});
                  }} className="cancel-btn">❌ Cancel</button>
                </div>
              </div>
            )}

            <div className="expenses-list">
              {expenses.length === 0 ? (
                <div className="no-expenses">
                  <p>No expenses added yet. Click "Add Expense" to start tracking!</p>
                </div>
              ) : (
                expenses.map((expense) => (
                  <div key={expense.id} className="expense-item">
                    {editingExpense?.id === expense.id ? (
                      <div className="edit-expense-form">
                        <div className="amount-input-wrapper">
                          <span className="currency-symbol">₹</span>
                          <input
                            type="number"
                            value={editingExpense.amount}
                            onChange={(e) => setEditingExpense({...editingExpense, amount: e.target.value})}
                            className="edit-input amount-input"
                          />
                        </div>
                        <select
                          value={editingExpense.category}
                          onChange={(e) => setEditingExpense({...editingExpense, category: e.target.value})}
                          className="edit-input"
                        >
                          {expenseCategories.map(cat => (
                            <option key={cat.value} value={cat.value}>{cat.label}</option>
                          ))}
                        </select>
                        <div className="edit-actions">
                          <button onClick={saveEditExpense} className="save-edit-btn">✅</button>
                          <button onClick={cancelEditExpense} className="cancel-edit-btn">❌</button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="expense-info">
                          <div className="expense-category" style={{ backgroundColor: getCategoryInfo(expense.category).color + '20', color: getCategoryInfo(expense.category).color }}>
                            {getCategoryInfo(expense.category).label}
                          </div>
                          <div className="expense-details">
                            <span className="expense-date">{new Date(expense.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                          </div>
                          <div className="expense-amount">
                            ₹{expense.amount.toLocaleString('en-IN')}
                          </div>
                        </div>
                        <div className="expense-actions">
                          <button onClick={() => startEditExpense(expense)} className="edit-btn" title="Edit">✏️</button>
                          <button onClick={() => removeExpense(expense.id)} className="remove-btn" title="Delete">🗑️</button>
                        </div>
                      </>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          <button onClick={calculateFinancials} className="analyze-btn">
            🔍 Analyze My Finances
          </button>
        </div>

        {financialData && (
          <div className="results-section">
            <div className="financial-summary">
              <h3>📈 AI Financial Analysis</h3>
              <div className="summary-cards">
                <div className="summary-card income">
                  <div className="card-icon">💰</div>
                  <div className="card-content">
                    <h4>Monthly Income</h4>
                    <p>₹{financialData.income.toLocaleString('en-IN')}</p>
                  </div>
                </div>
                <div className="summary-card expenses">
                  <div className="card-icon">💸</div>
                  <div className="card-content">
                    <h4>Total Expenses</h4>
                    <p>₹{financialData.totalExpenses.toLocaleString('en-IN')}</p>
                  </div>
                </div>
                <div className="summary-card savings">
                  <div className="card-icon">🎯</div>
                  <div className="card-content">
                    <h4>Recommended Savings</h4>
                    <p>₹{financialData.recommendedSavings.toLocaleString('en-IN')}</p>
                  </div>
                </div>
                <div className="summary-card available">
                  <div className="card-icon">🛍️</div>
                  <div className="card-content">
                    <h4>Available to Spend</h4>
                    <p>₹{financialData.availableSpending.toLocaleString('en-IN')}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="visualization-grid">
              <div className="chart-section">
                <h3>💹 Income Distribution</h3>
                <PieChart data={financialData} />
              </div>

              <ExpensesBreakdown data={financialData} />
            </div>

            <div className="ai-recommendations">
              <h3>🤖 AI-Powered Recommendations</h3>
              <div className="recommendations-grid">
                <div className="recommendation-card">
                  {financialData.recommendedSavings > 0 ? (
                    <>
                      <div className="rec-icon success">✅</div>
                      <div className="rec-content">
                        <h4>Great Financial Health!</h4>
                        <p>You can save ₹{financialData.recommendedSavings.toLocaleString('en-IN')} per month. Keep up the excellent work!</p>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="rec-icon warning">⚠️</div>
                      <div className="rec-content">
                        <h4>Budget Optimization Needed</h4>
                        <p>Your expenses exceed recommended levels. Consider reducing discretionary spending.</p>
                      </div>
                    </>
                  )}
                </div>

                <div className="recommendation-card">
                  <div className="rec-icon info">💡</div>
                  <div className="rec-content">
                    <h4>Savings Strategy</h4>
                    <p>Aim to save 20% of your income (₹{(financialData.income * 0.2).toLocaleString('en-IN')}) for optimal financial growth.</p>
                  </div>
                </div>

                <div className="recommendation-card">
                  <div className="rec-icon chart">📊</div>
                  <div className="rec-content">
                    <h4>Expense Analysis</h4>
                    <p>Your expense ratio is {financialData.expensePercentage.toFixed(1)}%. Ideal range is 50-70% of income.</p>
                  </div>
                </div>

                {financialData.expensePercentage > 80 && (
                  <div className="recommendation-card urgent">
                    <div className="rec-icon urgent">🚨</div>
                    <div className="rec-content">
                      <h4>Urgent Action Required</h4>
                      <p>High expense ratio detected. Consider reviewing your largest expense categories for potential reductions.</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;