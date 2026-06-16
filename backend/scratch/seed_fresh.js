require('dotenv').config();
const { drizzle } = require('drizzle-orm/node-postgres');
const { Pool } = require('pg');
const { eq } = require('drizzle-orm');
const bcrypt = require('bcryptjs');
const schema = require('../src/db/schema');

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool, { schema });

async function seed() {
  console.log('🌱 Seeding database...\n');

  try {
    // ── 1. Admin User ──────────────────────────────────────────
    const existing = await db.query.users.findFirst({
      where: eq(schema.users.email, 'admin@rentra.com')
    });

    if (!existing) {
      const hashed = await bcrypt.hash('admin123', 10);
      await db.insert(schema.users).values({
        name: 'Super Admin',
        email: 'admin@rentra.com',
        password: hashed,
        role: 'ADMIN',
        phone: '03001234567',
      });
      console.log('✅ Admin created   → admin@rentra.com / admin123');
    } else {
      console.log('ℹ️  Admin already exists');
    }

    // ── 2. HR User ─────────────────────────────────────────────
    const existingHR = await db.query.users.findFirst({
      where: eq(schema.users.email, 'hr@rentra.com')
    });
    if (!existingHR) {
      const hashed = await bcrypt.hash('hr123456', 10);
      await db.insert(schema.users).values({
        name: 'HR Manager',
        email: 'hr@rentra.com',
        password: hashed,
        role: 'HR',
        phone: '03009876543',
      });
      console.log('✅ HR created      → hr@rentra.com / hr123456');
    }

    // ── 3. Test Customer ───────────────────────────────────────
    const existingCust = await db.query.users.findFirst({
      where: eq(schema.users.email, 'customer@rentra.com')
    });
    if (!existingCust) {
      const hashed = await bcrypt.hash('cust1234', 10);
      await db.insert(schema.users).values({
        name: 'Test Customer',
        email: 'customer@rentra.com',
        password: hashed,
        role: 'CUSTOMER',
        phone: '03331234567',
        cnic: '35202-1234567-1',
      });
      console.log('✅ Customer created → customer@rentra.com / cust1234');
    }

    // ── 4. Test Driver ─────────────────────────────────────────
    const existingDriver = await db.query.users.findFirst({
      where: eq(schema.users.email, 'driver@rentra.com')
    });
    if (!existingDriver) {
      const hashed = await bcrypt.hash('driver123', 10);
      await db.insert(schema.users).values({
        name: 'Ahmed Driver',
        email: 'driver@rentra.com',
        password: hashed,
        role: 'DRIVER',
        phone: '03451234567',
      });
      console.log('✅ Driver created  → driver@rentra.com / driver123');
    }

    // ── 5. Vehicle Categories ──────────────────────────────────
    const cats = ['Compact', 'SUV', 'Luxury', 'Minivan', 'Truck'];
    for (const name of cats) {
      const exists = await db.query.vehicleCategories.findFirst({
        where: eq(schema.vehicleCategories.name, name)
      });
      if (!exists) {
        await db.insert(schema.vehicleCategories).values({ name });
        console.log(`✅ Category created → ${name}`);
      }
    }

    // ── 6. Sample Vehicles ─────────────────────────────────────
    const adminUser = await db.query.users.findFirst({
      where: eq(schema.users.email, 'admin@rentra.com')
    });

    const sampleVehicles = [
      { plateNo: 'LHR-001', model: 'Toyota Corolla', category: 'Compact', color: 'White', seatingCapacity: 5 },
      { plateNo: 'LHR-002', model: 'Honda Civic',    category: 'Compact', color: 'Silver', seatingCapacity: 5 },
      { plateNo: 'LHR-003', model: 'Toyota Fortuner', category: 'SUV',    color: 'Black', seatingCapacity: 7 },
      { plateNo: 'LHR-004', model: 'Honda BRV',      category: 'SUV',     color: 'Grey', seatingCapacity: 7 },
      { plateNo: 'LHR-005', model: 'Toyota Camry',   category: 'Luxury',  color: 'White', seatingCapacity: 5 },
      { plateNo: 'LHR-006', model: 'Toyota Hiace',   category: 'Minivan', color: 'White', seatingCapacity: 12 },
    ];

    for (const v of sampleVehicles) {
      const exists = await db.query.vehicles.findFirst({
        where: eq(schema.vehicles.plateNo, v.plateNo)
      });
      if (!exists) {
        await db.insert(schema.vehicles).values({
          ...v,
          ownershipType: 'COMPANY',
          status: 'AVAILABLE',
          creatorId: adminUser?.id,
        });
        console.log(`✅ Vehicle created → ${v.plateNo} ${v.model}`);
      }
    }

    console.log('\n🎉 Seed complete! You can now login at /login');
    console.log('\n📋 Credentials:');
    console.log('   Admin    → admin@rentra.com    / admin123');
    console.log('   HR       → hr@rentra.com       / hr123456');
    console.log('   Customer → customer@rentra.com / cust1234');
    console.log('   Driver   → driver@rentra.com   / driver123');

  } catch (e) {
    console.error('❌ Seed error:', e.message);
  } finally {
    pool.end();
  }
}

seed();
