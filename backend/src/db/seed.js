const bcrypt = require('bcryptjs');
const pool = require('../config/db');

async function seed() {
  try {
    const userCount = await pool.query('SELECT COUNT(*) FROM users');
    if (parseInt(userCount.rows[0].count) > 0) {
      console.log('Database already seeded, skipping...');
      await pool.end();
      process.exit(0);
    }

    const passwordHash = await bcrypt.hash('password123', 10);
    const adminHash = await bcrypt.hash('admin123', 10);

    // Admin user
    await pool.query(
      `INSERT INTO users (email, password_hash, name, age, occupation, income_range, financial_goals, savings_amount, life_stage, emergency_fund_months, role, xp, streak)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
      ['admin@genzinsurance.com', adminHash, 'Admin User', 30, 'Platform Admin', '100000+', ['Platform Management'], 50000, 'Established', 6, 'admin', 0, 0]
    );

    // Demo users
    const demoUsers = [
      { email: 'alex@demo.com', name: 'Alex Chen', age: 22, occupation: 'Software Engineer', income: '50000-75000', goals: ['Build emergency fund', 'Get life insurance'], savings: 8000, stage: 'Early Career', emergency: 2, xp: 450, streak: 7 },
      { email: 'priya@demo.com', name: 'Priya Sharma', age: 25, occupation: 'Marketing Manager', income: '75000-100000', goals: ['Health insurance', 'Start SIP'], savings: 15000, stage: 'Career Growth', emergency: 4, xp: 780, streak: 14 },
      { email: 'jordan@demo.com', name: 'Jordan Lee', age: 19, occupation: 'College Student', income: '0-25000', goals: ['Learn financial basics', 'Part-time savings'], savings: 1200, stage: 'Student', emergency: 1, xp: 120, streak: 3 },
      { email: 'sam@demo.com', name: 'Sam Rivera', age: 28, occupation: 'Freelance Designer', income: '25000-50000', goals: ['Income protection', 'Retirement planning'], savings: 22000, stage: 'Freelancer', emergency: 3, xp: 620, streak: 10 },
      { email: 'taylor@demo.com', name: 'Taylor Brooks', age: 24, occupation: 'Nurse', income: '50000-75000', goals: ['Family protection', 'Debt payoff'], savings: 9500, stage: 'Young Professional', emergency: 3, xp: 340, streak: 5 },
    ];

    for (const u of demoUsers) {
      await pool.query(
        `INSERT INTO users (email, password_hash, name, age, occupation, income_range, financial_goals, savings_amount, life_stage, emergency_fund_months, role, xp, streak, last_active_date)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'user', $11, $12, CURRENT_DATE)`,
        [u.email, passwordHash, u.name, u.age, u.occupation, u.income, u.goals, u.savings, u.stage, u.emergency, u.xp, u.streak]
      );
    }

    // Insurance products
    const products = [
      { name: 'SecureLife Term Plus', provider: 'SecureLife', type: 'Life Insurance', coverage: 500000, premium: 29.99, desc: 'Affordable term life insurance for young professionals starting their protection journey.', features: ['No medical exam', 'Instant approval', 'Flexible terms'], minAge: 18, maxAge: 45, suitable: ['Early Career', 'Young Professional', 'Student'] },
      { name: 'HealthShield Basic', provider: 'HealthShield', type: 'Health Insurance', coverage: 100000, premium: 49.99, desc: 'Essential health coverage with telehealth and preventive care benefits.', features: ['Telehealth included', 'Preventive care', 'Low deductible'], minAge: 18, maxAge: 55, suitable: ['Student', 'Freelancer', 'Early Career'] },
      { name: 'WealthGrow SIP Starter', provider: 'WealthGrow', type: 'Investment/SIP', coverage: 0, premium: 50.00, desc: 'Start your investment journey with as little as $50/month in diversified funds.', features: ['Auto-invest', 'Goal-based plans', 'Tax benefits'], minAge: 18, maxAge: 60, suitable: ['Early Career', 'Career Growth', 'Student'] },
      { name: 'FamilyGuard Whole Life', provider: 'FamilyGuard', type: 'Life Insurance', coverage: 1000000, premium: 89.99, desc: 'Comprehensive whole life policy with cash value accumulation for growing families.', features: ['Cash value growth', 'Lifetime coverage', 'Rider options'], minAge: 25, maxAge: 55, suitable: ['Career Growth', 'Young Professional', 'Established'] },
      { name: 'FlexHealth Premium', provider: 'FlexHealth', type: 'Health Insurance', coverage: 250000, premium: 79.99, desc: 'Premium health plan with mental health coverage and wellness rewards.', features: ['Mental health', 'Wellness rewards', 'Global coverage'], minAge: 22, maxAge: 60, suitable: ['Career Growth', 'Freelancer', 'Established'] },
      { name: 'IncomeProtect Disability', provider: 'IncomeShield', type: 'Disability Insurance', coverage: 3000, premium: 35.99, desc: 'Protect your income if illness or injury prevents you from working.', features: ['Short-term coverage', 'Quick claims', 'Partial disability'], minAge: 21, maxAge: 50, suitable: ['Freelancer', 'Early Career', 'Young Professional'] },
      { name: 'CriticalCare Rider Pack', provider: 'SecureLife', type: 'Rider', coverage: 100000, premium: 15.99, desc: 'Add critical illness coverage to your existing life policy.', features: ['Cancer coverage', 'Heart attack', 'Stroke protection'], minAge: 18, maxAge: 60, suitable: ['Early Career', 'Career Growth', 'Young Professional'] },
      { name: 'GenZ Starter Bundle', provider: 'GenZ Insurance', type: 'Bundle', coverage: 250000, premium: 59.99, desc: 'All-in-one starter package: term life + health + emergency fund guidance.', features: ['Life + Health combo', 'Financial coaching', 'Gamified learning'], minAge: 18, maxAge: 30, suitable: ['Student', 'Early Career'] },
    ];

    for (const p of products) {
      await pool.query(
        `INSERT INTO insurance_products (name, provider, type, coverage_amount, premium_monthly, description, features, min_age, max_age, suitable_for)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
        [p.name, p.provider, p.type, p.coverage, p.premium, p.desc, p.features, p.minAge, p.maxAge, p.suitable]
      );
    }

    // Challenges
    const challenges = [
      { title: 'Check Your Savings Rate', desc: 'Review your monthly savings and set a target for next month.', xp: 15, type: 'daily' },
      { title: 'Learn About Term Life', desc: 'Read about term life insurance and why it matters for Gen Z.', xp: 20, type: 'daily' },
      { title: 'Emergency Fund Check', desc: 'Calculate how many months of expenses your emergency fund covers.', xp: 25, type: 'daily' },
      { title: 'Insurance Vocabulary Quiz', desc: 'Complete a quick quiz on insurance terms like premium, deductible, and rider.', xp: 30, type: 'daily' },
      { title: 'Set a Financial Goal', desc: 'Add or update one financial goal in your profile.', xp: 15, type: 'daily' },
      { title: 'Compare Two Policies', desc: 'Visit the marketplace and compare two insurance products.', xp: 20, type: 'weekly' },
      { title: 'SIP Calculator Challenge', desc: 'Use the copilot to understand how SIPs grow over 10 years.', xp: 25, type: 'weekly' },
    ];

    for (const c of challenges) {
      await pool.query(
        'INSERT INTO challenges (title, description, xp_reward, challenge_type) VALUES ($1, $2, $3, $4)',
        [c.title, c.desc, c.xp, c.type]
      );
    }

    // Badges
    const badges = [
      { name: 'First Steps', desc: 'Complete your profile', icon: '🎯', xp: 0, criteria: 'profile_complete' },
      { name: 'Savings Starter', desc: 'Save your first $1,000', icon: '💰', xp: 100, criteria: 'savings_1000' },
      { name: 'Streak Master', desc: 'Maintain a 7-day streak', icon: '🔥', xp: 200, criteria: 'streak_7' },
      { name: 'Insurance Explorer', desc: 'View 5 marketplace products', icon: '🔍', xp: 150, criteria: 'view_5_products' },
      { name: 'Quiz Champion', desc: 'Score 100% on any quiz', icon: '🏆', xp: 250, criteria: 'quiz_perfect' },
      { name: 'Copilot Friend', desc: 'Have 10 conversations with AI copilot', icon: '🤖', xp: 300, criteria: 'chat_10' },
      { name: 'Protection Ready', desc: 'Reach readiness score of 70+', icon: '🛡️', xp: 400, criteria: 'readiness_70' },
      { name: 'Financial Guru', desc: 'Earn 1000 XP total', icon: '⭐', xp: 1000, criteria: 'xp_1000' },
    ];

    for (const b of badges) {
      await pool.query(
        'INSERT INTO badges (name, description, icon, xp_required, criteria) VALUES ($1, $2, $3, $4, $5)',
        [b.name, b.desc, b.icon, b.xp, b.criteria]
      );
    }

    // Quizzes
    const quizzes = [
      {
        title: 'Insurance Basics 101',
        desc: 'Test your knowledge of fundamental insurance concepts',
        xp: 25,
        questions: [
          { q: 'What is a premium?', options: ['Money you pay for coverage', 'Money you receive when filing a claim', 'A type of insurance policy', 'A government tax'], correct: 0 },
          { q: 'What does a deductible mean?', options: ['Monthly payment', 'Amount you pay before insurance kicks in', 'Maximum coverage limit', 'Insurance agent fee'], correct: 1 },
          { q: 'Term life insurance provides coverage for:', options: ['Lifetime', 'A specific period', 'Only health expenses', 'Retirement only'], correct: 1 },
          { q: 'What is a rider in insurance?', options: ['Insurance salesperson', 'Optional add-on coverage', 'Claim denial', 'Premium discount'], correct: 1 },
          { q: 'An emergency fund should ideally cover:', options: ['1 week', '3-6 months of expenses', '1 year of income', 'No savings needed'], correct: 1 },
        ],
      },
      {
        title: 'Gen Z Financial Literacy',
        desc: 'How well do you understand modern financial planning?',
        xp: 30,
        questions: [
          { q: 'What is a SIP?', options: ['Single Insurance Payment', 'Systematic Investment Plan', 'Savings Interest Program', 'Social Insurance Policy'], correct: 1 },
          { q: 'Compound interest means:', options: ['Interest on principal only', 'Interest on principal plus accumulated interest', 'Fixed rate always', 'No interest earned'], correct: 1 },
          { q: 'Health insurance is important because:', options: ['It is optional', 'Medical costs can be financially devastating', 'It replaces life insurance', 'Only for elderly'], correct: 1 },
          { q: 'Life insurance is most affordable when you are:', options: ['Older', 'Younger and healthier', 'Retired', 'Unemployed'], correct: 1 },
          { q: 'Financial readiness includes:', options: ['Only having savings', 'Savings, goals, emergency fund, and protection', 'Only insurance', 'Only investments'], correct: 1 },
        ],
      },
    ];

    for (const q of quizzes) {
      await pool.query(
        'INSERT INTO quizzes (title, description, questions, xp_reward) VALUES ($1, $2, $3, $4)',
        [q.title, q.desc, JSON.stringify(q.questions), q.xp]
      );
    }

    // Readiness scores for demo users
    const scores = [
      { userId: 2, score: 62, savings: 55, goals: 70, emergency: 40, engagement: 75, insurance: 60 },
      { userId: 3, score: 78, savings: 80, goals: 85, emergency: 70, engagement: 80, insurance: 75 },
      { userId: 4, score: 35, savings: 25, goals: 40, emergency: 20, engagement: 45, insurance: 30 },
      { userId: 5, score: 68, savings: 70, goals: 65, emergency: 55, engagement: 70, insurance: 65 },
      { userId: 6, score: 55, savings: 50, goals: 60, emergency: 45, engagement: 55, insurance: 50 },
    ];

    const suggestions = [
      ['Build emergency fund to 3 months', 'Consider term life insurance', 'Complete daily challenges for XP'],
      ['Explore premium health plans', 'Consider increasing SIP amount', 'Maintain your streak!'],
      ['Start with insurance basics quiz', 'Set up automatic savings', 'Learn about term life insurance'],
      ['Add disability insurance as freelancer', 'Increase emergency fund', 'Explore income protection'],
      ['Get family protection plan', 'Pay down high-interest debt', 'Complete profile for better recommendations'],
    ];

    for (let i = 0; i < scores.length; i++) {
      const s = scores[i];
      await pool.query(
        `INSERT INTO readiness_scores (user_id, score, savings_score, goals_score, emergency_score, engagement_score, insurance_score, suggestions)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [s.userId, s.score, s.savings, s.goals, s.emergency, s.engagement, s.insurance, JSON.stringify(suggestions[i])]
      );
    }

    // Recommendations for demo users
    const recs = [
      { userId: 2, productId: 1, confidence: 87.5, explanation: 'Based on your early career stage and goal to get life insurance, SecureLife Term Plus offers affordable coverage without a medical exam — perfect for getting started.' },
      { userId: 2, productId: 8, confidence: 82.0, explanation: 'The GenZ Starter Bundle combines life and health coverage at a student-friendly price point, aligning with your financial goals.' },
      { userId: 3, productId: 5, confidence: 91.0, explanation: 'With your career growth and health insurance goal, FlexHealth Premium provides comprehensive coverage including mental health benefits.' },
      { userId: 3, productId: 3, confidence: 88.5, explanation: 'Your SIP goal aligns perfectly with WealthGrow SIP Starter — begin investing systematically with just $50/month.' },
      { userId: 4, productId: 8, confidence: 95.0, explanation: 'As a student, the GenZ Starter Bundle is designed specifically for your life stage with bundled protection and financial coaching.' },
      { userId: 5, productId: 6, confidence: 89.0, explanation: 'Freelancers like you benefit most from IncomeProtect Disability — it safeguards your income when you cannot work.' },
      { userId: 6, productId: 4, confidence: 84.0, explanation: 'Your family protection goal makes FamilyGuard Whole Life an excellent choice for long-term security.' },
    ];

    for (const r of recs) {
      await pool.query(
        'INSERT INTO recommendations (user_id, product_id, confidence, explanation) VALUES ($1, $2, $3, $4)',
        [r.userId, r.productId, r.confidence, r.explanation]
      );
    }

    // User badges
    await pool.query('INSERT INTO user_badges (user_id, badge_id) VALUES (2, 1), (2, 2), (2, 3), (3, 1), (3, 3), (3, 5), (3, 7), (4, 1), (5, 1), (5, 4), (6, 1), (6, 2)');

    // Completed challenges
    await pool.query('INSERT INTO user_challenges (user_id, challenge_id) VALUES (2, 1), (2, 2), (3, 1), (3, 3), (3, 4), (5, 1), (5, 5)');

    // Quiz attempts
    await pool.query('INSERT INTO user_quiz_attempts (user_id, quiz_id, score, total_questions) VALUES (2, 1, 4, 5), (3, 1, 5, 5), (3, 2, 5, 5), (4, 1, 3, 5)');

    // Analytics events
    const events = [
      { userId: 2, type: 'login', meta: {} },
      { userId: 2, type: 'challenge_complete', meta: { challengeId: 1 } },
      { userId: 2, type: 'recommendation_click', meta: { productId: 1 } },
      { userId: 3, type: 'login', meta: {} },
      { userId: 3, type: 'quiz_complete', meta: { quizId: 1, score: 5 } },
      { userId: 3, type: 'marketplace_view', meta: { productId: 5 } },
      { userId: 3, type: 'marketplace_conversion', meta: { productId: 3 } },
      { userId: 4, type: 'login', meta: {} },
      { userId: 4, type: 'copilot_chat', meta: { messageCount: 3 } },
      { userId: 5, type: 'login', meta: {} },
      { userId: 5, type: 'recommendation_click', meta: { productId: 6 } },
      { userId: 6, type: 'login', meta: {} },
      { userId: 6, type: 'challenge_complete', meta: { challengeId: 5 } },
      { userId: 2, type: 'marketplace_conversion', meta: { productId: 8 } },
      { userId: 5, type: 'marketplace_view', meta: { productId: 6 } },
    ];

    for (const e of events) {
      await pool.query(
        'INSERT INTO analytics_events (user_id, event_type, metadata) VALUES ($1, $2, $3)',
        [e.userId, e.type, JSON.stringify(e.meta)]
      );
    }

    // Marketplace clicks
    await pool.query(
      `INSERT INTO marketplace_clicks (user_id, product_id, action) VALUES
       (2, 1, 'view'), (2, 1, 'click'), (2, 8, 'conversion'),
       (3, 5, 'view'), (3, 3, 'click'), (3, 3, 'conversion'),
       (4, 8, 'view'), (5, 6, 'view'), (5, 6, 'click'), (6, 4, 'view')`
    );

    // Sample chat messages
    await pool.query(
      `INSERT INTO chat_messages (user_id, role, content) VALUES
       (2, 'user', 'What is term life insurance?'),
       (2, 'assistant', 'Term life insurance provides coverage for a specific period (like 10, 20, or 30 years). If something happens to you during that term, your beneficiaries receive a payout. It''s the most affordable way for young people to get significant coverage — often just $20-30/month for $500K!'),
       (4, 'user', 'How much should I save for emergencies?'),
       (4, 'assistant', 'Great question! Financial experts recommend 3-6 months of essential expenses in an emergency fund. As a student, start with a mini emergency fund of $500-1000, then build up gradually. Even saving $25/week gets you to $1,300 in a year!')`
    );

    console.log('Database seeded successfully!');
    console.log('\nDemo accounts:');
    console.log('  Admin: admin@genzinsurance.com / admin123');
    console.log('  User:  alex@demo.com / password123');
    console.log('  User:  priya@demo.com / password123');
    console.log('  User:  jordan@demo.com / password123');
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  } finally {
    await pool.end();
    process.exit(0);
  }
}

seed();
