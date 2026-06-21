const express = require('express');
const pool = require('../config/db');
const { authenticate } = require('../middleware/auth');
const { chat } = require('../services/openai');
const { trackEvent } = require('../services/analytics');

const router = express.Router();

router.post('/message', authenticate, async (req, res) => {
  try {
    const { message } = req.body;
    if (!message?.trim()) {
      return res.status(400).json({ error: 'Message is required' });
    }

    const userResult = await pool.query(
      'SELECT name, age, occupation, income_range, financial_goals, savings_amount, life_stage FROM users WHERE id = $1',
      [req.user.id]
    );
    const userProfile = userResult.rows[0];

    await pool.query(
      'INSERT INTO chat_messages (user_id, role, content) VALUES ($1, $2, $3)',
      [req.user.id, 'user', message]
    );

    const response = await chat(req.user.id, message, userProfile);

    await pool.query(
      'INSERT INTO chat_messages (user_id, role, content) VALUES ($1, $2, $3)',
      [req.user.id, 'assistant', response]
    );

    await trackEvent(req.user.id, 'copilot_chat', { messageLength: message.length });

    res.json({ response });
  } catch (err) {
    console.error('Chat error:', err);
    res.status(500).json({ error: 'Failed to process message' });
  }
});

router.get('/history', authenticate, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT role, content, created_at FROM chat_messages WHERE user_id = $1 ORDER BY created_at ASC LIMIT 50',
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch chat history' });
  }
});

router.delete('/history', authenticate, async (req, res) => {
  try {
    await pool.query('DELETE FROM chat_messages WHERE user_id = $1', [req.user.id]);
    res.json({ message: 'Chat history cleared' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to clear history' });
  }
});

module.exports = router;
