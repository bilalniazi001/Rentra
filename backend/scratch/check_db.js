require('dotenv').config();
const { Pool } = require('pg');
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function check() {
  try {
    const users = await pool.query(
      "SELECT column_name FROM information_schema.columns WHERE table_name = 'users' ORDER BY ordinal_position"
    );
    console.log('USERS columns:', users.rows.map(x => x.column_name).join(', '));

    const vehicles = await pool.query(
      "SELECT column_name FROM information_schema.columns WHERE table_name = 'vehicles' ORDER BY ordinal_position"
    );
    console.log('VEHICLES columns:', vehicles.rows.map(x => x.column_name).join(', '));
  } catch (e) {
    console.error('Error:', e.message);
  } finally {
    pool.end();
  }
}
check();
