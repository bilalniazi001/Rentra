const { Pool } = require('pg');

const DATABASE_URL = "postgresql://postgres:bf32912112@localhost:5432/rentra_db?schema=public";

const pool = new Pool({
  connectionString: DATABASE_URL,
});

async function fixDatabase() {
  let client;
  try {
    client = await pool.connect();
    console.log("Connected successfully!");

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
    console.error("Operation failed!");
    console.error("Error Message:", err.message);
    console.error("Error Code:", err.code);
    
    if (err.code === '28P01') {
      console.log("\n--- TROUBLESHOOTING ---");
      console.log("The password in .env (bf32912112) seems to be incorrect for user 'postgres'.");
      console.log("Please check your PostgreSQL password and update the .env file.");
    }
  } finally {
    if (client) client.release();
    await pool.end();
  }
}

fixDatabase();
