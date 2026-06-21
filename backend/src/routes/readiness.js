const express = require('express');
const pool = require('../config/db');
const { authenticate } = require('../middleware/auth');
const { calculateReadinessScore } = require('../services/readiness');

const router = express.Router();

router.get('/', authenticate, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM readiness_scores WHERE user_id = $1', [req.user.id]);
    if (result.rows.length === 0) {
      const score = await calculateReadinessScore(req.user.id);
      return res.json(score);
    }
    const row = result.rows[0];
    res.json({
      score: row.score,
      breakdown: {
        savings_score: row.savings_score,
        goals_score: row.goals_score,
        emergency_score: row.emergency_score,
        engagement_score: row.engagement_score,
        insurance_score: row.insurance_score,
      },
      suggestions: row.suggestions,
      updated_at: row.updated_at,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch readiness score' });
  }
});

router.post('/recalculate', authenticate, async (req, res) => {
  try {
    const score = await calculateReadinessScore(req.user.id);
    res.json(score);
  } catch (err) {
    res.status(500).json({ error: 'Failed to recalculate score' });
  }
});

router.get('/dashboard', authenticate, async (req, res) => {
  try {
    const userId = req.user.id;

    const [readiness, user, recs, challenges, badges] = await Promise.all([
      pool.query('SELECT * FROM readiness_scores WHERE user_id = $1', [userId]),
      pool.query('SELECT savings_amount, financial_goals, xp, streak, life_stage FROM users WHERE id = $1', [userId]),
      pool.query(
        `SELECT r.*, p.name, p.type, p.premium_monthly, p.provider FROM recommendations r
         JOIN insurance_products p ON r.product_id = p.id WHERE r.user_id = $1 ORDER BY r.confidence DESC LIMIT 3`,
        [userId]
      ),
      pool.query(
        `SELECT COUNT(*) as completed FROM user_challenges WHERE user_id = $1 AND completed_at >= CURRENT_DATE - INTERVAL '7 days'`,
        [userId]
      ),
      pool.query(
        `SELECT b.* FROM badges b JOIN user_badges ub ON b.id = ub.badge_id WHERE ub.user_id = $1`,
        [userId]
      ),
    ]);

    const readinessData = readiness.rows[0] || { score: 0 };
    const userData = user.rows[0];

    const savingsGoal = 10000;
    const savingsProgress = Math.min(100, Math.round((parseFloat(userData.savings_amount) / savingsGoal) * 100));

    const insuranceGaps = [];
    if (readinessData.insurance_score < 60) insuranceGaps.push({ type: 'Life Insurance', severity: 'high', message: 'No adequate life coverage detected' });
    if (readinessData.emergency_score < 50) insuranceGaps.push({ type: 'Emergency Fund', severity: 'high', message: 'Emergency fund below recommended 3 months' });
    if (readinessData.insurance_score < 80) insuranceGaps.push({ type: 'Health Insurance', severity: 'medium', message: 'Consider comprehensive health coverage' });
    if (readinessData.savings_score < 50) insuranceGaps.push({ type: 'Savings', severity: 'medium', message: 'Savings rate below target for your income' });

    const timeline = [
      { stage: 'Financial Literacy', status: userData.xp >= 100 ? 'completed' : 'in_progress', description: 'Learn insurance basics' },
      { stage: 'Emergency Fund', status: readinessData.emergency_score >= 50 ? 'completed' : 'in_progress', description: 'Build 3-month safety net' },
      { stage: 'Basic Protection', status: readinessData.insurance_score >= 60 ? 'completed' : 'in_progress', description: 'Get term life coverage' },
      { stage: 'Health Coverage', status: readinessData.insurance_score >= 80 ? 'completed' : 'upcoming', description: 'Add health insurance' },
      { stage: 'Wealth Building', status: readinessData.savings_score >= 70 ? 'completed' : 'upcoming', description: 'Start SIP investments' },
      { stage: 'Full Protection', status: readinessData.score >= 85 ? 'completed' : 'upcoming', description: 'Complete financial protection plan' },
    ];

    res.json({
      financialHealthScore: readinessData.score || 0,
      breakdown: readinessData,
      insuranceGaps,
      savingsProgress: { current: parseFloat(userData.savings_amount), goal: savingsGoal, percentage: savingsProgress },
      recommendations: recs.rows,
      protectionTimeline: timeline,
      weeklyChallengesCompleted: parseInt(challenges.rows[0].completed),
      badges: badges.rows,
      xp: userData.xp,
      streak: userData.streak,
    });
  } catch (err) {
    console.error('Dashboard error:', err);
    res.status(500).json({ error: 'Failed to fetch dashboard' });
  }
});

module.exports = router;
