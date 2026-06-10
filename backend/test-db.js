require('dotenv').config();
const db = require('./src/lib/db');
const { users } = require('./src/db/schema');
const { desc } = require('drizzle-orm');


async function test() {
  try {
    console.log("Testing DB connection...");
    const data = await db.select().from(users).limit(1);
    console.log("Query successful:", data);
  } catch (err) {
    console.error("Query failed:", err);
  } finally {
    process.exit();
  }
}

test();
