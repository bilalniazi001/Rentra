const { PrismaClient } = require('@prisma/client');
const { PrismaBetterSqlite3 } = require('@prisma/adapter-better-sqlite3');
const Database = require('better-sqlite3');
require('dotenv').config();

const dbPath = 'file:./dev.db'; // Assuming relative to root or standard path
const adapter = new PrismaBetterSqlite3({ url: dbPath });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Seeding Vehicle Categories...');

  const categories = [
    { 
      name: 'Luxury Car', 
      description: 'Premium sedans and high-performance luxury vehicles.',
      image: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1600&q=80' 
    },
    { 
      name: 'Standard SUV', 
      description: 'Versatile and rugged family SUVs for all terrain.',
      image: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1600&q=80' 
    },
    { 
      name: 'Minivan', 
      description: 'Spacious and comfortable group transporters.',
      image: 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=1600&q=80' 
    }
  ];

  for (const cat of categories) {
    const category = await prisma.vehicleCategory.upsert({
      where: { name: cat.name },
      update: cat,
      create: cat,
    });
    console.log(`Created/Updated: ${category.name}`);
  }

  console.log('Seeding Complete.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
