const pool = require('../config/db');

function scoreFromSavings(savings, incomeRange) {
  const incomeMid = {
    '0-25000': 12500,
    '25000-50000': 37500,
    '50000-75000': 62500,
    '75000-100000': 87500,
    '100000+': 125000,
  };
  const income = incomeMid[incomeRange] || 50000;
  const ratio = savings / (income * 0.1);
  return Math.min(100, Math.round(ratio * 50));
}

function scoreFromGoals(goals) {
  if (!goals || goals.length === 0) return 20;
  if (goals.length >= 3) return 90;
  if (goals.length >= 2) return 70;
  return 50;
}

function scoreFromEmergency(months) {
  if (months >= 6) return 100;
  if (months >= 3) return 75;
  if (months >= 1) return 45;
  return 15;
}

function scoreFromEngagement(xp, streak) {
  const xpScore = Math.min(60, Math.round(xp / 20));
  const streakScore = Math.min(40, streak * 5);
  return xpScore + streakScore;
}

function scoreFromInsurance(age, lifeStage, goals) {
  let score = 30;
  if (goals?.some((g) => g.toLowerCase().includes('insurance'))) score += 30;
  if (age >= 25) score += 15;
  if (['Career Growth', 'Established', 'Young Professional'].includes(lifeStage)) score += 15;
  return Math.min(100, score);
}

function generateSuggestions(breakdown, user) {
  const suggestions = [];
  if (breakdown.emergency_score < 50) {
    suggestions.push('Build your emergency fund to cover at least 3 months of expenses');
  }
  if (breakdown.savings_score < 50) {
    suggestions.push('Increase your monthly savings rate — even 5% more makes a big difference');
  }
  if (breakdown.insurance_score < 60) {
    suggestions.push('Explore term life or health insurance options in the marketplace');
  }
  if (breakdown.goals_score < 60) {
    suggestions.push('Set specific, measurable financial goals in your profile');
  }
  if (breakdown.engagement_score < 50) {
    suggestions.push('Complete daily challenges and quizzes to boost your readiness score');
  }
  if (user.streak < 7) {
    suggestions.push('Maintain a 7-day streak to unlock the Streak Master badge');
  }
  if (suggestions.length === 0) {
    suggestions.push('Great job! Explore premium products to optimize your financial protection');
  }
  return suggestions;
}

async function calculateReadinessScore(userId) {
  const { rows } = await pool.query('SELECT * FROM users WHERE id = $1', [userId]);
  if (rows.length === 0) return null;

  const user = rows[0];
  const breakdown = {
    savings_score: scoreFromSavings(parseFloat(user.savings_amount), user.income_range),
    goals_score: scoreFromGoals(user.financial_goals),
    emergency_score: scoreFromEmergency(user.emergency_fund_months),
    engagement_score: scoreFromEngagement(user.xp, user.streak),
    insurance_score: scoreFromInsurance(user.age, user.life_stage, user.financial_goals),
  };

  const score = Math.round(
    breakdown.savings_score * 0.25 +
    breakdown.goals_score * 0.15 +
    breakdown.emergency_score * 0.25 +
    breakdown.engagement_score * 0.15 +
    breakdown.insurance_score * 0.20
  );

  const suggestions = generateSuggestions(breakdown, user);

  await pool.query(
    `INSERT INTO readiness_scores (user_id, score, savings_score, goals_score, emergency_score, engagement_score, insurance_score, suggestions, updated_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, CURRENT_TIMESTAMP)
     ON CONFLICT (user_id) DO UPDATE SET
       score = $2, savings_score = $3, goals_score = $4, emergency_score = $5,
       engagement_score = $6, insurance_score = $7, suggestions = $8, updated_at = CURRENT_TIMESTAMP`,
    [userId, score, breakdown.savings_score, breakdown.goals_score, breakdown.emergency_score, breakdown.engagement_score, breakdown.insurance_score, JSON.stringify(suggestions)]
  );

  return { score, breakdown, suggestions };
}

module.exports = { calculateReadinessScore, generateSuggestions };
