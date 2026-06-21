const fs = require('fs');
const path = require('path');
const pool = require('../config/db');

async function setup() {
  const schemaPath = path.join(__dirname, 'schema.sql');
  const schema = fs.readFileSync(schemaPath, 'utf8');

  let retries = 10;
  while (retries > 0) {
    try {
      await pool.query(schema);
      console.log('Database schema initialized successfully');
      await pool.end();
      process.exit(0);
    } catch (err) {
      retries--;
      if (retries === 0) {
        console.error('Failed to initialize database:', err.message);
        await pool.end();
        process.exit(1);
      }
      console.log(`Waiting for database... (${retries} retries left)`);
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
}

setup();
