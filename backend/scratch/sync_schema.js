require('dotenv').config();
const { Pool } = require('pg');
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function syncSchema() {
  const client = await pool.connect();
  try {
    console.log('Starting schema sync...\n');

    // ── USERS table: add missing columns ──────────────────────
    const userCols = [
      { name: 'license_no',     sql: 'VARCHAR(50) UNIQUE' },
      { name: 'license_expiry', sql: 'TIMESTAMP' },
    ];
    for (const col of userCols) {
      try {
        await client.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS ${col.name} ${col.sql}`);
        console.log(`✅ users.${col.name} added`);
      } catch (e) {
        console.log(`⚠️  users.${col.name}: ${e.message}`);
      }
    }

    // ── VEHICLES table: add missing columns ───────────────────
    const vehicleCols = [
      { name: 'image_url', sql: 'TEXT' },
      { name: 'category',  sql: 'VARCHAR(255)' },
      { name: 'chassis_no', sql: 'VARCHAR(50)' },
    ];
    for (const col of vehicleCols) {
      try {
        await client.query(`ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS ${col.name} ${col.sql}`);
        console.log(`✅ vehicles.${col.name} added`);
      } catch (e) {
        console.log(`⚠️  vehicles.${col.name}: ${e.message}`);
      }
    }

    // ── Verify final columns ───────────────────────────────────
    const u = await client.query(
      "SELECT column_name FROM information_schema.columns WHERE table_name='users' ORDER BY ordinal_position"
    );
    console.log('\nUSERS columns:', u.rows.map(r => r.column_name).join(', '));

    const v = await client.query(
      "SELECT column_name FROM information_schema.columns WHERE table_name='vehicles' ORDER BY ordinal_position"
    );
    console.log('VEHICLES columns:', v.rows.map(r => r.column_name).join(', '));

    console.log('\n✅ Schema sync complete!');
  } catch (e) {
    console.error('Error:', e.message);
  } finally {
    client.release();
    pool.end();
  }
}

syncSchema();
