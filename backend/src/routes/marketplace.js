const express = require('express');
const pool = require('../config/db');
const { authenticate } = require('../middleware/auth');
const { generateRecommendations } = require('../services/recommendations');
const { trackEvent } = require('../services/analytics');

const router = express.Router();

router.get('/', authenticate, async (req, res) => {
  try {
    const { search, type, minPremium, maxPremium } = req.query;
    let query = 'SELECT * FROM insurance_products WHERE active = true';
    const params = [];
    let paramIdx = 1;

    if (search) {
      query += ` AND (name ILIKE $${paramIdx} OR provider ILIKE $${paramIdx} OR description ILIKE $${paramIdx})`;
      params.push(`%${search}%`);
      paramIdx++;
    }
    if (type) {
      query += ` AND type = $${paramIdx}`;
      params.push(type);
      paramIdx++;
    }
    if (minPremium) {
      query += ` AND premium_monthly >= $${paramIdx}`;
      params.push(parseFloat(minPremium));
      paramIdx++;
    }
    if (maxPremium) {
      query += ` AND premium_monthly <= $${paramIdx}`;
      params.push(parseFloat(maxPremium));
      paramIdx++;
    }

    query += ' ORDER BY premium_monthly ASC';
    const result = await pool.query(query, params);

    const readiness = await pool.query('SELECT score FROM readiness_scores WHERE user_id = $1', [req.user.id]);
    const userScore = readiness.rows[0]?.score || 50;

    const products = result.rows.map((p) => ({
      ...p,
      suitability_score: Math.min(98, Math.round(
        50 +
        (p.suitable_for?.length || 0) * 5 +
        (userScore > 70 ? 10 : 0) +
        (p.premium_monthly < 50 ? 15 : 0)
      )),
    }));

    res.json(products);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

router.get('/meta/types', authenticate, async (req, res) => {
  try {
    const result = await pool.query('SELECT DISTINCT type FROM insurance_products WHERE active = true ORDER BY type');
    res.json(result.rows.map((r) => r.type));
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch types' });
  }
});

router.get('/:id', authenticate, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM insurance_products WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Product not found' });

    await pool.query(
      'INSERT INTO marketplace_clicks (user_id, product_id, action) VALUES ($1, $2, $3)',
      [req.user.id, req.params.id, 'view']
    );
    await trackEvent(req.user.id, 'marketplace_view', { productId: parseInt(req.params.id) });

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch product' });
  }
});

router.post('/:id/click', authenticate, async (req, res) => {
  try {
    await pool.query(
      'INSERT INTO marketplace_clicks (user_id, product_id, action) VALUES ($1, $2, $3)',
      [req.user.id, req.params.id, 'click']
    );
    await trackEvent(req.user.id, 'recommendation_click', { productId: parseInt(req.params.id) });
    res.json({ message: 'Click tracked' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to track click' });
  }
});

router.post('/:id/convert', authenticate, async (req, res) => {
  try {
    await pool.query(
      'INSERT INTO marketplace_clicks (user_id, product_id, action) VALUES ($1, $2, $3)',
      [req.user.id, req.params.id, 'conversion']
    );
    await trackEvent(req.user.id, 'marketplace_conversion', { productId: parseInt(req.params.id) });
    res.json({ message: 'Conversion tracked — thank you for your interest!' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to track conversion' });
  }
});

module.exports = router;
