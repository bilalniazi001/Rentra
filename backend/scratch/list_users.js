require('dotenv').config();
const { Pool } = require('pg');
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function listUsers() {
  try {
    const res = await pool.query(
      'SELECT id, name, email, role, phone, cnic, created_at FROM users ORDER BY id'
    );
    console.log(`\nTotal Users: ${res.rows.length}\n`);
    console.log('='.repeat(80));
    res.rows.forEach(u => {
      console.log(`ID: ${u.id} | Role: ${u.role.padEnd(10)} | Name: ${u.name.padEnd(20)} | Email: ${u.email}`);
    });
    console.log('='.repeat(80));
  } catch (e) {
    console.error('Error:', e.message);
  } finally {
    pool.end();
  }
}
listUsers();
