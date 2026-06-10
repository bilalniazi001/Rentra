require('dotenv').config();
const db = require('./src/lib/db');
const { users } = require('./src/db/schema');
const bcrypt = require('bcryptjs');

async function seed() {
  try {
    console.log("Seeding Database...");
    
    const adminEmail = 'admin@rentra.com';
    const adminPassword = 'admin123';
    
    // Check if admin already exists
    const existing = await db.query.users.findFirst({
      where: (u, { eq }) => eq(u.email, adminEmail)
    });
    
    if (existing) {
      console.log("Admin user already exists.");
    } else {
      const hashedPassword = await bcrypt.hash(adminPassword, 10);
      await db.insert(users).values({
        name: 'Super Admin',
        email: adminEmail,
        password: hashedPassword,
        role: 'ADMIN',
        phone: '1234567890'
      });
      console.log("Admin user created successfully!");
      console.log("Email: " + adminEmail);
      console.log("Password: " + adminPassword);
    }
    
  } catch (err) {
    console.error("Seed failed:", err);
  } finally {
    process.exit();
  }
}

seed();
