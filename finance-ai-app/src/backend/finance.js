const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');

// Import models (adjusted paths)
const Expense = require('./Expense');
const Income = require('./Income');
const User = require('./User');

// ✅ Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');

  if (!token) {
    return res.status(401).json({ message: 'Access denied. No token provided.' });
  }

  try {
    const verified = jwt.verify(token, process.env.JWT_SECRET || 'defaultsecret');
    req.user = verified;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid token.' });
  }
};

// ✅ Add Income
router.post('/income', authenticateToken, async (req, res) => {
  try {
    const { amount, month, year } = req.body;

    if (!amount || !month || !year) {
      return res.status(400).json({ message: 'All fields (amount, month, year) are required.' });
    }

    const income = new Income({
      userId: req.user.userId,
      amount,
      month,
      year,
    });

    await income.save();
    res.status(201).json({ message: 'Income added successfully', income });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ✅ Get Incomes
router.get('/income', authenticateToken, async (req, res) => {
  try {
    const incomes = await Income.find({ userId: req.user.userId }).sort({ createdAt: -1 });
    res.json(incomes);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ✅ Add Expense
router.post('/expense', authenticateToken, async (req, res) => {
  try {
    const { name, amount, category, date } = req.body;

    if (!name || !amount || !category || !date) {
      return res.status(400).json({ message: 'All fields (name, amount, category, date) are required.' });
    }

    const expense = new Expense({
      userId: req.user.userId,
      name,
      amount,
      category,
      date,
    });

    await expense.save();
    res.status(201).json({ message: 'Expense added successfully', expense });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ✅ Get All Expenses
router.get('/expenses', authenticateToken, async (req, res) => {
  try {
    const expenses = await Expense.find({ userId: req.user.userId }).sort({ date: -1 });
    res.json(expenses);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ✅ Update Expense
router.put('/expense/:id', authenticateToken, async (req, res) => {
  try {
    const { name, amount, category, date } = req.body;

    const expense = await Expense.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.userId },
      { name, amount, category, date },
      { new: true }
    );

    if (!expense) {
      return res.status(404).json({ message: 'Expense not found.' });
    }

    res.json({ message: 'Expense updated successfully', expense });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ✅ Delete Expense
router.delete('/expense/:id', authenticateToken, async (req, res) => {
  try {
    const expense = await Expense.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.userId,
    });

    if (!expense) {
      return res.status(404).json({ message: 'Expense not found.' });
    }

    res.json({ message: 'Expense deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ✅ Update User Profile
router.put('/profile', authenticateToken, async (req, res) => {
  try {
    const updates = req.body;

    const user = await User.findByIdAndUpdate(
      req.user.userId,
      updates,
      { new: true, select: '-password' }
    );

    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    res.json({ message: 'Profile updated successfully', user });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
