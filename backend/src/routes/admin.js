const express = require('express');
const pool = require('../config/db');
const { authenticate, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate, requireAdmin);

router.get('/dashboard', async (req, res) => {
  try {
    const [
      totalUsers,
      activeUsers,
      avgScore,
      recClicks,
      conversions,
      totalEvents,
      challengeCompletions,
      totalChallenges,
      segmentation,
      recentEvents,
      revenueData,
    ] = await Promise.all([
      pool.query("SELECT COUNT(*) FROM users WHERE role = 'user'"),
      pool.query("SELECT COUNT(*) FROM users WHERE role = 'user' AND last_active_date >= CURRENT_DATE - INTERVAL '7 days'"),
      pool.query('SELECT AVG(score) as avg FROM readiness_scores'),
      pool.query("SELECT COUNT(*) FROM analytics_events WHERE event_type = 'recommendation_click'"),
      pool.query("SELECT COUNT(*) FROM analytics_events WHERE event_type = 'marketplace_conversion'"),
      pool.query('SELECT COUNT(*) FROM analytics_events'),
      pool.query("SELECT COUNT(*) FROM analytics_events WHERE event_type = 'challenge_complete'"),
      pool.query('SELECT COUNT(*) FROM user_challenges'),
      pool.query(`
        SELECT
          CASE
            WHEN score < 40 THEN 'Beginner (0-39)'
            WHEN score < 60 THEN 'Developing (40-59)'
            WHEN score < 80 THEN 'Ready (60-79)'
            ELSE 'Protected (80-100)'
          END as segment,
          COUNT(*) as count
        FROM readiness_scores GROUP BY segment ORDER BY segment
      `),
      pool.query('SELECT event_type, COUNT(*) as count FROM analytics_events GROUP BY event_type ORDER BY count DESC'),
      pool.query(`
        SELECT p.name, COUNT(mc.id) as conversions, SUM(p.premium_monthly * 12) as annual_revenue
        FROM marketplace_clicks mc
        JOIN insurance_products p ON mc.product_id = p.id
        WHERE mc.action = 'conversion'
        GROUP BY p.name ORDER BY conversions DESC
      `),
    ]);

    const engagementRate = totalUsers.rows[0].count > 0
      ? Math.round((activeUsers.rows[0].count / totalUsers.rows[0].count) * 100)
      : 0;

    const challengeRate = totalChallenges.rows[0].count > 0
      ? Math.round((challengeCompletions.rows[0].count / totalChallenges.rows[0].count) * 100)
      : 0;

    const projectedRevenue = revenueData.rows.reduce((sum, r) => sum + parseFloat(r.annual_revenue || 0), 0);

    res.json({
      totalUsers: parseInt(totalUsers.rows[0].count),
      activeUsers: parseInt(activeUsers.rows[0].count),
      avgReadinessScore: Math.round(parseFloat(avgScore.rows[0].avg) || 0),
      recommendationClicks: parseInt(recClicks.rows[0].count),
      marketplaceConversions: parseInt(conversions.rows[0].count),
      engagementRate,
      challengeCompletionRate: challengeRate,
      revenueProjection: projectedRevenue,
      userSegmentation: segmentation.rows,
      eventBreakdown: recentEvents.rows,
      revenueByProduct: revenueData.rows,
      totalEvents: parseInt(totalEvents.rows[0].count),
    });
  } catch (err) {
    console.error('Admin dashboard error:', err);
    res.status(500).json({ error: 'Failed to fetch admin dashboard' });
  }
});

router.get('/users', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT u.id, u.email, u.name, u.age, u.occupation, u.life_stage, u.xp, u.streak, u.created_at,
             rs.score as readiness_score
      FROM users u LEFT JOIN readiness_scores rs ON u.id = rs.user_id
      WHERE u.role = 'user' ORDER BY u.created_at DESC
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

router.delete('/users/:id', async (req, res) => {
  try {
    await pool.query("DELETE FROM users WHERE id = $1 AND role = 'user'", [req.params.id]);
    res.json({ message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

router.get('/products', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM insurance_products ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

router.post('/products', async (req, res) => {
  try {
    const { name, provider, type, coverage_amount, premium_monthly, description, features, min_age, max_age, suitable_for, active } = req.body;
    const result = await pool.query(
      `INSERT INTO insurance_products (name, provider, type, coverage_amount, premium_monthly, description, features, min_age, max_age, suitable_for, active)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING *`,
      [name, provider, type, coverage_amount, premium_monthly, description, features || [], min_age || 18, max_age || 65, suitable_for || [], active !== false]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create product' });
  }
});

router.put('/products/:id', async (req, res) => {
  try {
    const { name, provider, type, coverage_amount, premium_monthly, description, features, min_age, max_age, suitable_for, active } = req.body;
    const result = await pool.query(
      `UPDATE insurance_products SET name=$1, provider=$2, type=$3, coverage_amount=$4, premium_monthly=$5,
       description=$6, features=$7, min_age=$8, max_age=$9, suitable_for=$10, active=$11 WHERE id=$12 RETURNING *`,
      [name, provider, type, coverage_amount, premium_monthly, description, features, min_age, max_age, suitable_for, active, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Product not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update product' });
  }
});

router.delete('/products/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM insurance_products WHERE id = $1', [req.params.id]);
    res.json({ message: 'Product deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete product' });
  }
});

module.exports = router;
