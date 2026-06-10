const { PrismaClient } = require('@prisma/client');
const { PrismaBetterSqlite3 } = require('@prisma/adapter-better-sqlite3');
const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');

const dbPath = 'file:./dev.db';
const adapter = new PrismaBetterSqlite3({ url: dbPath });
const prisma = new PrismaClient({ adapter });

async function main() {
  const hashedPassword = await bcrypt.hash('password123', 10);

  // 1. Create Owner
  const owner = await prisma.user.upsert({
    where: { email: 'owner@rentra.com' },
    update: {},
    create: {
      email: 'owner@rentra.com',
      name: 'Malik Khan',
      password: hashedPassword,
      role: 'OWNER',
      cnic: '42101-1234567-1',
      phone: '0300-1122334'
    }
  });

  // 2. Create Customer
  const customer = await prisma.user.upsert({
    where: { email: 'customer@test.com' },
    update: {},
    create: {
      email: 'customer@test.com',
      name: 'Ahmed Shah',
      password: hashedPassword,
      role: 'CUSTOMER',
      cnic: '42101-7654321-1',
      phone: '0311-5566778'
    }
  });

  // 3. Create Vehicles
  const v1 = await prisma.vehicle.create({
    data: {
      plateNo: 'ABC-1234',
      model: 'Toyota Corolla 2024',
      ownershipType: 'BORROWED',
      ownerId: owner.id,
      status: 'RENTED',
      monthlyPayout: 80000
    }
  });

  const v2 = await prisma.vehicle.create({
    data: {
      plateNo: 'XYZ-9876',
      model: 'Honda Civic 2023',
      ownershipType: 'COMPANY',
      status: 'AVAILABLE'
    }
  });

  // 4. Create Booking
  const booking = await prisma.booking.create({
    data: {
      vehicleId: v1.id,
      customerId: customer.id,
      startDate: new Date('2026-04-01'),
      endDate: new Date('2026-04-10'),
      rentalBasis: 'DAILY',
      baseRate: 5000,
      totalRent: 45000,
      status: 'COMPLETED'
    }
  });

  // 5. Create Transactions (Ledger)
  await prisma.transaction.createMany({
    data: [
      {
        accountType: 'CASH',
        type: 'CREDIT',
        category: 'RENT',
        amount: 45000,
        description: 'Rent Payment: ABC-1234 (Ahmed Shah)',
        bookingId: booking.id,
        createdAt: new Date('2026-04-10')
      },
      {
        accountType: 'CASH',
        type: 'DEBIT',
        category: 'FUEL',
        amount: 5200,
        description: 'Fuel Refill: ABC-1234',
        createdAt: new Date('2026-04-05')
      },
      {
        accountType: 'CASH',
        type: 'DEBIT',
        category: 'MAINTENANCE',
        amount: 12000,
        description: 'Brake Service: XYZ-9876',
        createdAt: new Date('2026-04-08')
      }
    ]
  });

  // 6. Maintenance record
  await prisma.maintenance.create({
    data: {
      vehicleId: v2.id,
      type: 'Brake Service',
      cost: 12000,
      date: new Date('2026-04-08'),
      notes: 'Front and rear pads replaced'
    }
  });

  console.log('Finance Seed Data Created Successfully');
}

main()
  .catch(e => console.error(e))
  .finally(() => prisma.$disconnect());
