require('dotenv').config();
const { Client } = require('pg');

async function migrate() {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  try {
    await client.connect();
    console.log('Connected to DB');

    await client.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS license_no VARCHAR(50) UNIQUE');
    await client.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS license_expiry TIMESTAMP');
    
    console.log('Migration successful: Added license_no and license_expiry to users table');
  } catch (err) {
    console.error('Migration error:', err);
  } finally {
    await client.end();
  }
}

migrate();
