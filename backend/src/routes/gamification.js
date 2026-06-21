const express = require('express');
const pool = require('../config/db');
const { authenticate } = require('../middleware/auth');
const { calculateReadinessScore } = require('../services/readiness');
const { trackEvent } = require('../services/analytics');

const router = express.Router();

async function updateStreak(userId) {
  const { rows } = await pool.query('SELECT streak, last_active_date FROM users WHERE id = $1', [userId]);
  const user = rows[0];
  const today = new Date().toISOString().split('T')[0];
  const lastActive = user.last_active_date ? new Date(user.last_active_date).toISOString().split('T')[0] : null;

  let newStreak = user.streak;
  if (lastActive !== today) {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    if (lastActive === yesterdayStr) {
      newStreak = user.streak + 1;
    } else if (lastActive !== today) {
      newStreak = 1;
    }

    await pool.query('UPDATE users SET streak = $1, last_active_date = CURRENT_DATE WHERE id = $2', [newStreak, userId]);
  }
  return newStreak;
}

async function awardXP(userId, amount) {
  await pool.query('UPDATE users SET xp = xp + $1 WHERE id = $2', [amount, userId]);
  await checkBadges(userId);
}

async function checkBadges(userId) {
  const user = (await pool.query('SELECT * FROM users WHERE id = $1', [userId])).rows[0];
  const badges = (await pool.query('SELECT * FROM badges')).rows;
  const earned = (await pool.query('SELECT badge_id FROM user_badges WHERE user_id = $1', [userId])).rows.map((b) => b.badge_id);

  for (const badge of badges) {
    if (earned.includes(badge.id)) continue;

    let qualify = false;
    switch (badge.criteria) {
      case 'profile_complete':
        qualify = user.name && user.age && user.occupation && user.life_stage;
        break;
      case 'savings_1000':
        qualify = parseFloat(user.savings_amount) >= 1000;
        break;
      case 'streak_7':
        qualify = user.streak >= 7;
        break;
      case 'readiness_70': {
        const rs = await pool.query('SELECT score FROM readiness_scores WHERE user_id = $1', [userId]);
        qualify = rs.rows[0]?.score >= 70;
        break;
      }
      case 'xp_1000':
        qualify = user.xp >= 1000;
        break;
      case 'quiz_perfect': {
        const qa = await pool.query('SELECT COUNT(*) FROM user_quiz_attempts WHERE user_id = $1 AND score = total_questions', [userId]);
        qualify = parseInt(qa.rows[0].count) > 0;
        break;
      }
      case 'chat_10': {
        const chats = await pool.query('SELECT COUNT(*) FROM chat_messages WHERE user_id = $1 AND role = $2', [userId, 'user']);
        qualify = parseInt(chats.rows[0].count) >= 10;
        break;
      }
      case 'view_5_products': {
        const views = await pool.query('SELECT COUNT(DISTINCT product_id) FROM marketplace_clicks WHERE user_id = $1 AND action = $2', [userId, 'view']);
        qualify = parseInt(views.rows[0].count) >= 5;
        break;
      }
    }

    if (qualify) {
      await pool.query('INSERT INTO user_badges (user_id, badge_id) VALUES ($1, $2) ON CONFLICT DO NOTHING', [userId, badge.id]);
    }
  }
}

router.get('/challenges', authenticate, async (req, res) => {
  try {
    const challenges = await pool.query('SELECT * FROM challenges WHERE active = true ORDER BY challenge_type, id');
    const completed = await pool.query(
      'SELECT challenge_id FROM user_challenges WHERE user_id = $1 AND completed_at >= CURRENT_DATE',
      [req.user.id]
    );
    const completedIds = completed.rows.map((r) => r.challenge_id);

    res.json(challenges.rows.map((c) => ({ ...c, completed: completedIds.includes(c.id) })));
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch challenges' });
  }
});

router.post('/challenges/:id/complete', authenticate, async (req, res) => {
  try {
    const challenge = await pool.query('SELECT * FROM challenges WHERE id = $1', [req.params.id]);
    if (challenge.rows.length === 0) return res.status(404).json({ error: 'Challenge not found' });

    const existing = await pool.query(
      'SELECT id FROM user_challenges WHERE user_id = $1 AND challenge_id = $2 AND completed_at >= CURRENT_DATE',
      [req.user.id, req.params.id]
    );
    if (existing.rows.length > 0) {
      return res.status(400).json({ error: 'Challenge already completed today' });
    }

    await pool.query(
      'INSERT INTO user_challenges (user_id, challenge_id) VALUES ($1, $2)',
      [req.user.id, req.params.id]
    );

    const xp = challenge.rows[0].xp_reward;
    await awardXP(req.user.id, xp);
    await updateStreak(req.user.id);
    await calculateReadinessScore(req.user.id);
    await trackEvent(req.user.id, 'challenge_complete', { challengeId: parseInt(req.params.id), xp });

    const user = (await pool.query('SELECT xp, streak FROM users WHERE id = $1', [req.user.id])).rows[0];
    res.json({ message: 'Challenge completed!', xpEarned: xp, totalXp: user.xp, streak: user.streak });
  } catch (err) {
    res.status(500).json({ error: 'Failed to complete challenge' });
  }
});

router.get('/quizzes', authenticate, async (req, res) => {
  try {
    const result = await pool.query('SELECT id, title, description, xp_reward, questions FROM quizzes WHERE active = true');
    const quizzes = result.rows.map((q) => ({
      id: q.id,
      title: q.title,
      description: q.description,
      xp_reward: q.xp_reward,
      questionCount: q.questions.length,
    }));
    res.json(quizzes);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch quizzes' });
  }
});

router.get('/quizzes/:id', authenticate, async (req, res) => {
  try {
    const result = await pool.query('SELECT id, title, description, xp_reward, questions FROM quizzes WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Quiz not found' });

    const quiz = result.rows[0];
    const questions = quiz.questions.map((q) => ({
      q: q.q,
      options: q.options,
    }));

    res.json({ ...quiz, questions });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch quiz' });
  }
});

router.post('/quizzes/:id/submit', authenticate, async (req, res) => {
  try {
    const { answers } = req.body;
    const result = await pool.query('SELECT * FROM quizzes WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Quiz not found' });

    const quiz = result.rows[0];
    let score = 0;
    quiz.questions.forEach((q, i) => {
      if (answers[i] === q.correct) score++;
    });

    await pool.query(
      'INSERT INTO user_quiz_attempts (user_id, quiz_id, score, total_questions) VALUES ($1, $2, $3, $4)',
      [req.user.id, req.params.id, score, quiz.questions.length]
    );

    const xpEarned = Math.round((score / quiz.questions.length) * quiz.xp_reward);
    await awardXP(req.user.id, xpEarned);
    await updateStreak(req.user.id);
    await calculateReadinessScore(req.user.id);
    await trackEvent(req.user.id, 'quiz_complete', { quizId: parseInt(req.params.id), score });

    res.json({
      score,
      total: quiz.questions.length,
      xpEarned,
      percentage: Math.round((score / quiz.questions.length) * 100),
      answers: quiz.questions.map((q, i) => ({ correct: q.correct, yourAnswer: answers[i] })),
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to submit quiz' });
  }
});

router.get('/badges', authenticate, async (req, res) => {
  try {
    const allBadges = await pool.query('SELECT * FROM badges ORDER BY xp_required');
    const earned = await pool.query(
      'SELECT badge_id, earned_at FROM user_badges WHERE user_id = $1',
      [req.user.id]
    );
    const earnedMap = Object.fromEntries(earned.rows.map((e) => [e.badge_id, e.earned_at]));

    res.json(allBadges.rows.map((b) => ({
      ...b,
      earned: !!earnedMap[b.id],
      earned_at: earnedMap[b.id] || null,
    })));
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch badges' });
  }
});

router.get('/stats', authenticate, async (req, res) => {
  try {
    const user = (await pool.query('SELECT xp, streak FROM users WHERE id = $1', [req.user.id])).rows[0];
    const badges = (await pool.query('SELECT COUNT(*) FROM user_badges WHERE user_id = $1', [req.user.id])).rows[0];
    const challenges = (await pool.query('SELECT COUNT(*) FROM user_challenges WHERE user_id = $1', [req.user.id])).rows[0];
    const quizzes = (await pool.query('SELECT COUNT(*) FROM user_quiz_attempts WHERE user_id = $1', [req.user.id])).rows[0];

    res.json({
      xp: user.xp,
      streak: user.streak,
      badgesEarned: parseInt(badges.count),
      challengesCompleted: parseInt(challenges.count),
      quizzesTaken: parseInt(quizzes.count),
      level: Math.floor(user.xp / 200) + 1,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

module.exports = router;
