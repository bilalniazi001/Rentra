require('dotenv').config();
const { Client } = require('pg');

async function dropConstraint() {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  try {
    await client.connect();
    console.log('Connected to DB');

    // Find the unique constraint name for chassis_no
    const findQuery = `
      SELECT conname 
      FROM pg_constraint 
      WHERE conrelid = 'vehicles'::regclass 
      AND contype = 'u' 
      AND conkey @> (
        SELECT ARRAY[attnum] 
        FROM pg_attribute 
        WHERE attrelid = 'vehicles'::regclass 
        AND attname = 'chassis_no'
      )
    `;
    
    const res = await client.query(findQuery);
    
    if (res.rows.length > 0) {
      for (const row of res.rows) {
        console.log('Dropping unique constraint:', row.conname);
        await client.query(`ALTER TABLE vehicles DROP CONSTRAINT "${row.conname}"`);
      }
      console.log('Successfully dropped unique constraints on chassis_no');
    } else {
      console.log('No unique constraints found on chassis_no');
    }

    // Also ensure engine_no can be null/empty if the user desires later, 
    // but for now let's just make engine_no nullable too if it isn't.
    await client.query('ALTER TABLE vehicles ALTER COLUMN engine_no DROP NOT NULL');
    console.log('Made engine_no nullable');

  } catch (err) {
    console.error('Error during migration:', err);
  } finally {
    await client.end();
  }
}

dropConstraint();
