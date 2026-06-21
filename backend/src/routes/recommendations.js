const express = require('express');
const pool = require('../config/db');
const { authenticate } = require('../middleware/auth');
const { generateRecommendations } = require('../services/recommendations');
const { trackEvent } = require('../services/analytics');

const router = express.Router();

router.get('/', authenticate, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT r.*, p.name, p.provider, p.type, p.coverage_amount, p.premium_monthly, p.description, p.features
       FROM recommendations r JOIN insurance_products p ON r.product_id = p.id
       WHERE r.user_id = $1 ORDER BY r.confidence DESC`,
      [req.user.id]
    );

    if (result.rows.length === 0) {
      const recs = await generateRecommendations(req.user.id);
      return res.json(recs);
    }

    res.json(result.rows.map((r) => ({
      id: r.id,
      product_id: r.product_id,
      confidence: parseFloat(r.confidence),
      explanation: r.explanation,
      product: {
        id: r.product_id,
        name: r.name,
        provider: r.provider,
        type: r.type,
        coverage_amount: r.coverage_amount,
        premium_monthly: r.premium_monthly,
        description: r.description,
        features: r.features,
      },
    })));
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch recommendations' });
  }
});

router.post('/refresh', authenticate, async (req, res) => {
  try {
    const recs = await generateRecommendations(req.user.id);
    await trackEvent(req.user.id, 'recommendations_refresh', {});
    res.json(recs);
  } catch (err) {
    res.status(500).json({ error: 'Failed to refresh recommendations' });
  }
});

router.post('/:productId/click', authenticate, async (req, res) => {
  try {
    await trackEvent(req.user.id, 'recommendation_click', { productId: parseInt(req.params.productId) });
    await pool.query(
      'INSERT INTO marketplace_clicks (user_id, product_id, action) VALUES ($1, $2, $3)',
      [req.user.id, req.params.productId, 'click']
    );
    res.json({ message: 'Click tracked' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to track click' });
  }
});

module.exports = router;
