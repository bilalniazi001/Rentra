const { Pool } = require('pg');

// Try with no password
const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'rentra_db',
  port: 5432,
});

async function fixDatabase() {
  let client;
  try {
    client = await pool.connect();
    console.log("Connected successfully with NO PASSWORD!");

    const queries = [
      `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "license_no" VARCHAR(50) UNIQUE;`,
      `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "license_expiry" TIMESTAMP;`
    ];

    for (let query of queries) {
      await client.query(query);
      console.log(`Executed: ${query}`);
    }

    console.log("Database updated successfully!");
  } catch (err) {
    console.error("Connection failed without password.");
  } finally {
    if (client) client.release();
    await pool.end();
  }
}

fixDatabase();
