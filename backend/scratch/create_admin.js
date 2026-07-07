/**
 * Creates/resets admin user for Rentra
 * Run: node scratch/create_admin.js
 */
require('dotenv').config();
const bcrypt = require('bcryptjs');
const { drizzle } = require('drizzle-orm/node-postgres');
const { Pool } = require('pg');
const { eq } = require('drizzle-orm');
const schema = require('../src/db/schema');

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool, { schema });

async function main() {
  console.log('🔧 Creating admin user...');

  const hashedPassword = await bcrypt.hash('admin123', 10);
  const email = 'admin@rentra.com';

  // Check if already exists
  const existing = await db.query.users.findFirst({
    where: eq(schema.users.email, email),
  });

  if (existing) {
    // Update role + password to ensure it's correct
    await db.update(schema.users)
      .set({ role: 'ADMIN', password: hashedPassword })
      .where(eq(schema.users.email, email));
    console.log('✅ Admin user updated:', email);
  } else {
    await db.insert(schema.users).values({
      name: 'Super Admin',
      email,
      password: hashedPassword,
      role: 'ADMIN',
    });
    console.log('✅ Admin user created:', email);
  }

  console.log('\n📋 Login credentials:');
  console.log('   Email   : admin@rentra.com');
  console.log('   Password: admin123');
  console.log('   Role    : ADMIN');
  console.log('\n   URL: http://localhost:3000/login\n');

  await pool.end();
}

main().catch(err => {
  console.error('❌ Error:', err.message);
  process.exit(1);
});
