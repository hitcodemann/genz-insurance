const pool = require('../config/db');

async function trackEvent(userId, eventType, metadata = {}) {
  try {
    await pool.query(
      'INSERT INTO analytics_events (user_id, event_type, metadata) VALUES ($1, $2, $3)',
      [userId, eventType, JSON.stringify(metadata)]
    );
  } catch (err) {
    console.error('Analytics tracking error:', err.message);
  }
}

module.exports = { trackEvent };
