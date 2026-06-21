const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const { authenticate } = require('../middleware/auth');
const { trackEvent } = require('../services/analytics');
const { calculateReadinessScore } = require('../services/readiness');
const { generateRecommendations } = require('../services/recommendations');

const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    const { email, password, name, age, occupation, income_range, financial_goals, savings_amount, life_stage, emergency_fund_months } = req.body;

    if (!email || !password || !name) {
      return res.status(400).json({ error: 'Email, password, and name are required' });
    }

    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email.toLowerCase()]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const result = await pool.query(
      `INSERT INTO users (email, password_hash, name, age, occupation, income_range, financial_goals, savings_amount, life_stage, emergency_fund_months, last_active_date)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, CURRENT_DATE) RETURNING id, email, name, role`,
      [email.toLowerCase(), passwordHash, name, age, occupation, income_range, financial_goals || [], savings_amount || 0, life_stage, emergency_fund_months || 0]
    );

    const user = result.rows[0];
    await calculateReadinessScore(user.id);
    await generateRecommendations(user.id);
    await trackEvent(user.id, 'register', {});

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({ token, user });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: 'Registration failed' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }

    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email.toLowerCase()]);
    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = result.rows[0];
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    await pool.query('UPDATE users SET last_active_date = CURRENT_DATE WHERE id = $1', [user.id]);
    await trackEvent(user.id, 'login', {});

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({
      token,
      user: { id: user.id, email: user.email, name: user.name, role: user.role },
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Login failed' });
  }
});

router.get('/me', authenticate, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, email, name, age, occupation, income_range, financial_goals, savings_amount, life_stage, emergency_fund_months, role, xp, streak, created_at FROM users WHERE id = $1',
      [req.user.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'User not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

router.put('/me', authenticate, async (req, res) => {
  try {
    const { name, age, occupation, income_range, financial_goals, savings_amount, life_stage, emergency_fund_months } = req.body;

    const result = await pool.query(
      `UPDATE users SET name = COALESCE($1, name), age = COALESCE($2, age), occupation = COALESCE($3, occupation),
       income_range = COALESCE($4, income_range), financial_goals = COALESCE($5, financial_goals),
       savings_amount = COALESCE($6, savings_amount), life_stage = COALESCE($7, life_stage),
       emergency_fund_months = COALESCE($8, emergency_fund_months), updated_at = CURRENT_TIMESTAMP
       WHERE id = $9 RETURNING id, email, name, age, occupation, income_range, financial_goals, savings_amount, life_stage, emergency_fund_months, role, xp, streak`,
      [name, age, occupation, income_range, financial_goals, savings_amount, life_stage, emergency_fund_months, req.user.id]
    );

    await calculateReadinessScore(req.user.id);
    await generateRecommendations(req.user.id);
    await trackEvent(req.user.id, 'profile_update', {});

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

module.exports = router;
