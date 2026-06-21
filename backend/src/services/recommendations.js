const pool = require('../config/db');

async function generateRecommendations(userId) {
  const userResult = await pool.query('SELECT * FROM users WHERE id = $1', [userId]);
  if (userResult.rows.length === 0) return [];

  const user = userResult.rows[0];
  const readinessResult = await pool.query('SELECT score FROM readiness_scores WHERE user_id = $1', [userId]);
  const readinessScore = readinessResult.rows[0]?.score || 50;

  const productsResult = await pool.query('SELECT * FROM insurance_products WHERE active = true');
  const products = productsResult.rows;

  const recommendations = [];

  for (const product of products) {
    if (user.age && (user.age < product.min_age || user.age > product.max_age)) continue;

    let confidence = 50;
    const reasons = [];

    if (product.suitable_for?.includes(user.life_stage)) {
      confidence += 20;
      reasons.push(`designed for ${user.life_stage} individuals`);
    }

    const goalMatch = user.financial_goals?.some((goal) => {
      const g = goal.toLowerCase();
      if (g.includes('life') && product.type.includes('Life')) return true;
      if (g.includes('health') && product.type.includes('Health')) return true;
      if (g.includes('sip') && product.type.includes('Investment')) return true;
      if (g.includes('protection') && product.type.includes('Life')) return true;
      if (g.includes('income') && product.type.includes('Disability')) return true;
      return false;
    });

    if (goalMatch) {
      confidence += 25;
      reasons.push('matches your financial goals');
    }

    const incomeMid = { '0-25000': 12500, '25000-50000': 37500, '50000-75000': 62500, '75000-100000': 87500, '100000+': 125000 };
    const income = incomeMid[user.income_range] || 50000;
    const premiumRatio = product.premium_monthly / (income / 12);
    if (premiumRatio < 0.05) {
      confidence += 10;
      reasons.push('affordable for your income level');
    } else if (premiumRatio > 0.15) {
      confidence -= 15;
    }

    if (readinessScore >= 70 && product.type.includes('Premium')) confidence += 5;
    if (readinessScore < 40 && product.type === 'Bundle') confidence += 15;

    confidence = Math.max(30, Math.min(98, confidence));

    const explanation = reasons.length > 0
      ? `We recommend ${product.name} because it ${reasons.join(' and ')}. With a ${confidence.toFixed(1)}% match to your profile, this ${product.type.toLowerCase()} product from ${product.provider} offers ${product.description?.slice(0, 100)}...`
      : `${product.name} is a solid ${product.type} option from ${product.provider} that could complement your financial plan based on your current profile.`;

    recommendations.push({
      product_id: product.id,
      product,
      confidence: parseFloat(confidence.toFixed(1)),
      explanation,
    });
  }

  recommendations.sort((a, b) => b.confidence - a.confidence);
  const top = recommendations.slice(0, 5);

  await pool.query('DELETE FROM recommendations WHERE user_id = $1', [userId]);
  for (const rec of top) {
    await pool.query(
      'INSERT INTO recommendations (user_id, product_id, confidence, explanation) VALUES ($1, $2, $3, $4)',
      [userId, rec.product_id, rec.confidence, rec.explanation]
    );
  }

  return top;
}

module.exports = { generateRecommendations };
