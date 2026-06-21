const path = require('path');
const fs = require('fs');
const { Client } = require('pg');
require('dotenv').config();

const DATA_DIR = path.join(__dirname, '../../pgdata');
const DEFAULT_URL = 'postgresql://genz_user:genz_password@localhost:5432/genz_insurance';

async function canConnect(url) {
  const client = new Client({ connectionString: url });
  try {
    await client.connect();
    await client.query('SELECT 1');
    await client.end();
    return true;
  } catch {
    try { await client.end(); } catch { /* ignore */ }
    return false;
  }
}

function isInitialized() {
  return fs.existsSync(path.join(DATA_DIR, 'PG_VERSION'));
}

async function startEmbeddedPostgres() {
  const { default: EmbeddedPostgres } = await import('embedded-postgres');

  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  console.log('Starting embedded PostgreSQL...');
  const pg = new EmbeddedPostgres({
    databaseDir: DATA_DIR,
    user: 'genz_user',
    password: 'genz_password',
    port: 5432,
    persistent: true,
    initdbFlags: ['--encoding=UTF8', '--locale=C'],
  });

  if (!isInitialized()) {
    console.log('Initializing database cluster (first run may download binaries)...');
    await pg.initialise();
  }

  await pg.start();

  try {
    await pg.createDatabase('genz_insurance');
    console.log('Created database: genz_insurance');
  } catch {
    /* database already exists */
  }

  process.env.DATABASE_URL = DEFAULT_URL;
  console.log('Embedded PostgreSQL running on localhost:5432');
  return pg;
}

async function ensurePostgres() {
  const url = process.env.DATABASE_URL || DEFAULT_URL;
  process.env.DATABASE_URL = url;

  if (await canConnect(url)) {
    console.log('PostgreSQL already available');
    return null;
  }

  return startEmbeddedPostgres();
}

if (require.main === module) {
  ensurePostgres()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Failed to start PostgreSQL:', err.message);
      process.exit(1);
    });
}

module.exports = { ensurePostgres, startEmbeddedPostgres };
