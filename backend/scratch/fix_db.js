require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

async function fixDatabase() {
  const client = await pool.connect();
  try {
    console.log("Checking and fixing 'users' table columns...");

    // Add missing columns if they don't exist
    const queries = [
      `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "cnic" VARCHAR(20) UNIQUE;`,
      `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "phone" VARCHAR(20);`,
      `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "base_salary" NUMERIC(12, 2) DEFAULT 0;`,
      `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "license_no" VARCHAR(50) UNIQUE;`,
      `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "license_expiry" TIMESTAMP;`,
      `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "updated_at" TIMESTAMP DEFAULT NOW();`
    ];

    for (let query of queries) {
      try {
        await client.query(query);
        console.log(`Executed: ${query}`);
      } catch (err) {
        console.warn(`Failed to execute: ${query}. Error: ${err.message}`);
      }
    }

    console.log("Database fix completed!");
  } catch (err) {
    console.error("Database fix failed:", err);
  } finally {
    client.release();
    await pool.end();
  }
}

fixDatabase();
