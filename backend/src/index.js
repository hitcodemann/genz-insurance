require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { ensurePostgres } = require('./db/ensure-postgres');

const authRoutes = require('./routes/auth');
const readinessRoutes = require('./routes/readiness');
const chatRoutes = require('./routes/chat');
const marketplaceRoutes = require('./routes/marketplace');
const recommendationsRoutes = require('./routes/recommendations');
const gamificationRoutes = require('./routes/gamification');
const adminRoutes = require('./routes/admin');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:3000', process.env.FRONTEND_URL].filter(Boolean), credentials: true }));
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'GenZ Insurance Copilot API' });
});

app.use('/api/auth', authRoutes);
app.use('/api/readiness', readinessRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/marketplace', marketplaceRoutes);
app.use('/api/recommendations', recommendationsRoutes);
app.use('/api/gamification', gamificationRoutes);
app.use('/api/admin', adminRoutes);

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

async function bootstrap() {
  await ensurePostgres();

  const fs = require('fs');
  const { execSync } = require('child_process');
  const setupPath = require('path').join(__dirname, 'db/setup.js');
  const seedPath = require('path').join(__dirname, 'db/seed.js');

  try {
    execSync(`node "${setupPath}"`, { stdio: 'inherit', env: process.env });
    execSync(`node "${seedPath}"`, { stdio: 'inherit', env: process.env });
  } catch (err) {
    console.log('Setup/seed note:', err.message);
  }

  app.listen(PORT, () => {
    console.log(`GenZ Insurance Copilot API running on port ${PORT}`);
  });
}

bootstrap().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
