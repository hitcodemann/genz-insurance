const OpenAI = require('openai');

let openai = null;
if (process.env.OPENAI_API_KEY) {
  openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

const SYSTEM_PROMPT = `You are GenZ Insurance Copilot, a friendly AI financial advisor designed for Gen Z users (ages 18-30). Your role is to:

1. Explain insurance and financial concepts in simple, relatable language (no jargon!)
2. Help users understand life insurance, health insurance, savings, SIPs, riders, and financial planning
3. Provide personalized guidance based on their profile
4. Be encouraging and supportive about building financial habits
5. Never provide specific legal or tax advice — recommend consulting professionals for that
6. Keep responses concise (2-4 paragraphs max) and use emojis sparingly
7. When discussing products, focus on education rather than hard selling

You have expertise in: term life insurance, whole life, health insurance, disability insurance, emergency funds, SIPs/systematic investment plans, insurance riders, deductibles, premiums, and Gen Z financial challenges like student debt and gig economy income.`;

const FALLBACK_RESPONSES = {
  'term life': 'Term life insurance is like renting protection for a set period (10-30 years). It\'s super affordable for young people — often $20-30/month for $500K coverage! If something happens during the term, your loved ones get a tax-free payout. Perfect for covering student loans, rent, or supporting family while you build wealth.',
  'health insurance': 'Health insurance helps cover medical costs so one hospital visit doesn\'t wipe out your savings. Key terms: premium (monthly cost), deductible (what you pay first), and copay (fixed fee per visit). As a Gen Z-er, look for plans with telehealth, mental health coverage, and preventive care included!',
  'emergency fund': 'An emergency fund is your financial safety net — money set aside for surprises like job loss or medical bills. Start with $500-1000 as a mini fund, then aim for 3-6 months of essential expenses. Pro tip: keep it in a high-yield savings account, separate from your checking!',
  'sip': 'A SIP (Systematic Investment Plan) lets you invest a fixed amount regularly (like $50/month) into mutual funds or ETFs. It uses "dollar-cost averaging" — you buy more when prices are low and less when high. Starting early is your superpower thanks to compound interest!',
  'rider': 'An insurance rider is an add-on to your base policy — like customizing your pizza! Common riders include: critical illness (pays if you get cancer/heart attack), waiver of premium (stops payments if disabled), and accidental death (extra payout). They\'re usually cheap and add valuable protection.',
  'default': 'Great question! Building financial literacy is one of the best investments you can make. I can help explain insurance concepts, savings strategies, SIPs, and help you understand what protection you might need based on your life stage. What specific topic would you like to explore?',
};

function getFallbackResponse(message) {
  const lower = message.toLowerCase();
  for (const [key, response] of Object.entries(FALLBACK_RESPONSES)) {
    if (key !== 'default' && lower.includes(key)) return response;
  }
  if (lower.includes('insurance')) return FALLBACK_RESPONSES['term life'];
  if (lower.includes('save') || lower.includes('saving')) return FALLBACK_RESPONSES['emergency fund'];
  if (lower.includes('invest')) return FALLBACK_RESPONSES['sip'];
  return FALLBACK_RESPONSES['default'];
}

async function chat(userId, message, userProfile) {
  const profileContext = userProfile
    ? `\nUser profile: ${userProfile.name}, age ${userProfile.age}, ${userProfile.occupation}, income ${userProfile.income_range}, life stage: ${userProfile.life_stage}, savings: $${userProfile.savings_amount}, goals: ${userProfile.financial_goals?.join(', ')}`
    : '';

  if (!openai) {
    return getFallbackResponse(message) + '\n\n💡 Tip: Add your OPENAI_API_KEY for fully personalized AI responses!';
  }

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT + profileContext },
        { role: 'user', content: message },
      ],
      max_tokens: 500,
      temperature: 0.7,
    });

    return completion.choices[0].message.content;
  } catch (err) {
    console.error('OpenAI error:', err.message);
    return getFallbackResponse(message);
  }
}

module.exports = { chat, getFallbackResponse };
